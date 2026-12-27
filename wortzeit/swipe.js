const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Keep the original question visible until it has left the stack.
export async function leave(card, side) {
  if (!card.animate || reduced()) return;
  const prev = getComputedStyle(card).transform;
  card.classList.remove("swing");
  card.inert = true;
  const rect = card.getBoundingClientRect();
  const distance = side < 0 ? -rect.right - 60 : innerWidth - rect.left + 60;
  const motion = card.animate(
    [
      { transform: prev, opacity: 1 },
      {
        transform: `translateX(${distance * 0.48}px) rotate(${side * 8}deg)`,
        opacity: 1,
        offset: 0.62,
      },
      {
        transform: `translateX(${distance}px) rotate(${side * 14}deg)`,
        opacity: 0.45,
      },
    ],
    {
      duration: 380,
      easing: "cubic-bezier(.36,.06,.65,.95)",
      fill: "forwards",
    },
  );
  try {
    await motion.finished;
  } catch {
  } finally {
    card.inert = false;
    motion.cancel();
  }
}

export function bindSwipe(card, first) {
  if (first && !reduced()) card.classList.add("swing");
  card.addEventListener("pointerdown", () => card.classList.remove("swing"), {
    once: true,
  });
  card.addEventListener("animationend", (e) => {
    if (e.animationName === "swing") card.classList.remove("swing");
  });
  let drag;
  const buttons = card.querySelectorAll('[data-a="choice"]');
  const reset = () => {
    drag = null;
    card.style.transform = "";
    card.removeAttribute("data-lean");
  };
  card.onpointerdown = (e) => {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest("button,a,input,summary")
    )
      return;
    card.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  function move(e) {
    if (e.pointerId !== drag?.id) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) return reset();
    const threshold = Math.min(88, card.offsetWidth * 0.21);
    const offset = Math.max(-120, Math.min(x, 120));
    if (!reduced())
      card.style.transform =
        "translateX(" + offset + "px) rotate(" + offset / 18 + "deg)";
    const index = x > 0 ? 1 : 0;
    if (Math.abs(x) >= threshold && Math.abs(x) > 1.3 * Math.abs(y)) {
      card.dataset.lean = index;
      return index;
    }
    card.removeAttribute("data-lean");
  }
  card.onpointermove = move;
  card.onpointerup = (e) => {
    const index = move(e);
    if (index !== undefined) buttons[index].click();
    reset();
  };
  card.onpointercancel = card.onlostpointercapture = reset;
}
