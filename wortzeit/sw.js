const version = "wortzeit-1.7.3";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          [
            "./",
            "index.html",
            "app.js",
            "speech.js",
            "swipe.js",
            "style.css",
            "content.js",
            "grammar.js",
            "browse.js",
            "habits.js",
            "reinforce.js",
            "reminders.js",
            "demo.js",
            "demo-data.js",
            "lexicon.js",
            "contrasts.js",
            "pairs.js",
            "forms.js",
            "memory.js",
            "data.js",
            "fsrs.js",
            "icon.png",
            "apple-touch-icon.png",
            "wortzeit-512.png",
            "app.webmanifest",
            "sans.woff2",
            "display.woff2",
          ].map((u) => new Request(u, { cache: "reload" })),
        ),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("wortzeit-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  );
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(version)
        .then(
          async (cache) =>
            (await cache.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
};
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    (async () => {
      const existing = (await self.clients.matchAll({ type: "window" })).find(
        (w) =>
          w.url.startsWith(self.registration.scope) &&
          !new URL(w.url).searchParams.has("demo"),
      );
      if (existing) return existing.focus();
      return self.clients.openWindow(self.registration.scope);
    })(),
  );
});
const jokes = (name) => [
  `${name}, ¿te has olvidado de mí? Camilo se va a poner triste 🥺`,
  `${name}, entre tú y yo… ¿qué le digo a Camilo si pregunta por el alemán? 👀`,
  `Ich vermisse dich, ${name}. Y eso que solo te he pedido una frase.`,
  `${name}, una tarjetita y aquí nadie le cuenta nada a Camilo 🤐`,
  `${name}, ¿lo nuestro era solo hasta el B1.2? 💔`,
  `Camilo me dijo que eras de palabra, ${name}. Me vale una en alemán.`,
  `${name}, llevamos todo el día sin hablarnos. ¿Empezamos con un hallo? 🥲`,
  `${name}, si me vas a dejar en visto, al menos dime cómo se dice en alemán.`,
  `${name}, hoy me conformo con un verbo. Mañana ya negociamos.`,
  `${name}, ¿qué tiene el sofá que no tenga yo? Aparte de a ti.`,
];
async function notify(test) {
  let name = "";
  try {
    const cache = await caches.open("local-wortzeit-notices");
    name = await (
      await cache.match(new URL("name.local", self.registration.scope).href)
    )?.text();
  } catch {}
  // iOS adds its own “from Wortzeit” attribution.
  const title = test ? "holaaa todo bien??" : "Hallo!";
  const messages = jokes(name);
  const body = test
    ? name
      ? `¡Bienvenido, ${name}!`
      : "¡Bienvenido!"
    : name
      ? messages[Math.floor(Date.now() / 86400000) % messages.length]
      : "¿Una frase en alemán para mantener tu racha?";
  await self.registration.showNotification(title, {
    body,
    tag: test ? "wortzeit-test" : "wortzeit-daily",
    icon: new URL("wortzeit-512.png", self.registration.scope).href,
  });
}
self.addEventListener("push", (e) =>
  e.waitUntil(notify(e.data?.text() === "test")),
);
