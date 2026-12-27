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
        inform("Aviso desactivado.");
        return;
      }
      if (!(
        "Notification" in window &&
        "serviceWorker" in navigator &&
        "pushManager" in ServiceWorkerRegistration.prototype
      )) {
        inform("En iPhone, abre Wortzeit desde la pantalla de inicio.");
        return;
      }
      if ((await Notification.requestPermission()) !== "granted") {
        inform("Permite los avisos en tu dispositivo.");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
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
          (await welcome())
            ? "Aviso activado. Saludo enviado."
            : "Aviso activado.",
        );
      } catch {
        inform("Aviso activado. No se pudo enviar el saludo.");
      }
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
