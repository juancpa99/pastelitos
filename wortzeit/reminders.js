const key = "wortzeit.reminder",
  stamp = "wortzeit.sent";
const nameKey = "wortzeit.firstName",
  greeted = "wortzeit.welcome";
export const firstName = () => localStorage.getItem(nameKey) || "";
export async function saveName(value) {
  const name = value.trim().replace(/\s+/g, " ").slice(0, 30);
  localStorage.setItem(nameKey, name);
  // A separate local cache lets the worker read the name when the app is closed.
  if ("caches" in window) {
    const cache = await caches.open("local-wortzeit-notices");
    await cache.put(
      new URL("./name.local", import.meta.url),
      new Response(name),
    );
  }
}
export async function welcome() {
  if (!localStorage.getItem(key) || localStorage.getItem(greeted)) return false;
  const sub = await subscription();
  if (!sub || localStorage.getItem(greeted)) return false;
  localStorage.setItem(greeted, "1");
  try {
    await post("test", sub);
    return true;
  } catch (e) {
    localStorage.removeItem(greeted);
    throw e;
  }
}
export async function clearName() {
  localStorage.removeItem(nameKey);
  localStorage.removeItem(offered);
  localStorage.removeItem(greeted);
  if ("caches" in window) await caches.delete("local-wortzeit-notices");
}
const api = "https://wortzeit-push.vercel.app/api/notify";
const applicationServerKey = Uint8Array.from(
  atob(
    "BHxVqw0i-z_G9vyEY7zZpL327d57SFpsJq7Dv9tuidWhkMpLPolnmDvwM9dS1OztdvGL3IMoDiA6WPtp8iUdFdo"
      .replaceAll("-", "+")
      .replaceAll("_", "/") + "=",
  ),
  (c) => c.charCodeAt(0),
);
const madrid = (t) =>
  new Date(t).toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
async function post(op, sub, done = false) {
  const response = await fetch(api, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, sub, done }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error(String(response.status));
}
const subscription = async () =>
  (
    await navigator.serviceWorker.getRegistration()
  )?.pushManager?.getSubscription();
export async function checkReminder(d) {
  if (!localStorage.getItem(key)) return;
  const today = madrid(Date.now());
  if (
    localStorage.getItem(stamp) === today ||
    !d.log.some((e) => madrid(e.time) === today)
  )
    return;
  const sub = await subscription();
  if (!sub) {
    localStorage.removeItem(key);
    return;
  }
  await post("done", sub);
  localStorage.setItem(stamp, today);
}
export async function clearReminder() {
  if (localStorage.getItem(key)) {
    const sub = await subscription();
    if (sub) {
      await post("disable", sub);
      await sub.unsubscribe();
    }
  }
  localStorage.removeItem(key);
  localStorage.removeItem(stamp);
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    for (const n of (await reg?.getNotifications()) || [])
      if (n.tag.startsWith("wortzeit-")) n.close();
  } catch {}
}
const offered = "wortzeit.reminderOffered";
const supported = () =>
  "Notification" in window &&
  "serviceWorker" in navigator &&
  "ServiceWorkerRegistration" in window &&
  "pushManager" in ServiceWorkerRegistration.prototype;
async function enableReminder(d, inform) {
  if (!supported()) {
    inform("En iPhone, abre Wortzeit desde la pantalla de inicio.");
    return;
  }
  if (
    Notification.permission !== "granted" &&
    (Notification.permission === "denied" ||
      (await Notification.requestPermission()) !== "granted")
  ) {
    inform("Permite los avisos en tu dispositivo.");
    return;
  }
  const reg = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) =>
      setTimeout(() => reject(Error("timeout")), 10000),
    ),
  ]);
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    }));
  const today = madrid(Date.now()),
    done = d.log.some((e) => madrid(e.time) === today);
  await post("enable", sub, done);
  localStorage.setItem(key, "1");
  if (done) localStorage.setItem(stamp, today);
  try {
    inform(
      (await welcome()) ? "Aviso activado. Saludo enviado." : "Aviso activado.",
    );
  } catch {
    inform("Aviso activado. No se pudo enviar el saludo.");
  }
}
export async function offerReminder(d, notice) {
  if (!supported() || !navigator.onLine || localStorage.getItem(offered))
    return;
  if (localStorage.getItem(key)) {
    if (await subscription()) return;
    localStorage.removeItem(key);
  }
  if (
    !document.querySelector(".hero") ||
    document.querySelector("dialog[open]")
  )
    return;
  const el = document.createElement("dialog");
  el.setAttribute("aria-labelledby", "askTitle");
  const denied = Notification.permission === "denied";
  el.innerHTML = denied
    ? `<h2 id="askTitle">Avisos bloqueados</h2><p>Si quieres un recordatorio diario, permite las notificaciones de Wortzeit en los ajustes del dispositivo. Después activa el aviso en la app.</p><button class="primary wide" data-close>Entendido</button>`
    : `<h2 id="askTitle">¿Te aviso para practicar?</h2><p>Un aviso al día, solo si aún no has practicado.</p>
  <button class="primary wide" data-enable>Activar notificaciones</button><button class="link wide" data-close>Ahora no</button>`;
  el.onclose = () => el.remove();
  el.querySelector("[data-close]").onclick = () => el.close();
  const button = el.querySelector("[data-enable]");
  if (button)
    button.onclick = () => {
      button.disabled = true;
      // Keep permission request in the tap handler on iOS.
      enableReminder(d, notice).catch(() =>
        notice("No se pudo activar. Inténtalo en Ajustes."),
      );
      el.close();
    };
  document.body.append(el);
  el.showModal();
  localStorage.setItem(offered, "1");
}
export function bindReminder(box, d) {
  const toggle = box.querySelector("#alarmToggle"),
    test = box.querySelector("#testNotice"),
    status = box.querySelector("#alarmStatus");
  function refresh() {
    const on = !!localStorage.getItem(key);
    toggle.textContent = on ? "Desactivar" : "Activar";
    toggle.setAttribute("aria-pressed", String(on));
    test.hidden = !on;
  }
  refresh();
  const inform = (message) => {
    status.textContent = message;
  };
  toggle.onclick = async () => {
    toggle.disabled = test.disabled = true;
    try {
      if (localStorage.getItem(key)) {
        await clearReminder();
        localStorage.setItem(offered, "1");
        inform("Aviso desactivado.");
        return;
      }
      await enableReminder(d, inform);
    } catch {
      inform("No se pudo cambiar el aviso. Comprueba la conexión.");
    } finally {
      toggle.disabled = test.disabled = false;
      refresh();
    }
  };
  test.onclick = async () => {
    test.disabled = true;
    try {
      await post("test", await subscription());
      localStorage.setItem(greeted, "1");
      inform("Prueba enviada.");
    } catch (e) {
      inform(
        e.message === "429"
          ? "Espera un minuto para repetir."
          : "No se pudo enviar la prueba.",
      );
    } finally {
      test.disabled = false;
    }
  };
}
