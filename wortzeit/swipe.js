const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The answer replaces the live card immediately. Only its inert copy flies out.
export function leave(card, side) {
  if (!card.animate || reduced()) return;
  const prev = card.style.transform;
  card.style.transform = "none";
  const rect = card.getBoundingClientRect();
  card.style.transform = prev;
  const copy = card.cloneNode(true);
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  for (const el of copy.querySelectorAll("[id],[data-a]")) {
    el.removeAttribute("id");
    el.removeAttribute("data-a");
  }
  Object.assign(copy.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: 12,
    margin: "0",
    left: rect.left + "px",
    top: rect.top + "px",
    width: rect.width + "px",
    height: rect.height + "px",
    animation: "none",
  });
  document.body.append(copy);
  const motion = copy.animate(
    [
      { transform: prev || "none", opacity: 1 },
      {
        transform:
          "translateX(" +
          (side * (innerWidth + rect.width)) / 1.45 +
          "px) rotate(" +
          side * 13 +
          "deg)",
        opacity: 0,
      },
    ],
    { duration: 245, easing: "cubic-bezier(.36,0,.7,.5)" },
  );
  motion.onfinish = motion.oncancel = () => copy.remove();
}

export function bindSwipe(card) {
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
