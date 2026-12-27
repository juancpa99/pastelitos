const version = "wortzeit-1.7.1";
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
self.addEventListener("push", (e) => {
  const test = e.data?.text() === "test";
  e.waitUntil(
    self.registration.showNotification("Wortzeit", {
      body: test
        ? "Aviso de prueba · Todo listo."
        : "¿Una frase en alemán para mantener tu racha?",
      tag: test ? "wortzeit-test" : "wortzeit-daily",
      icon: new URL("icon.png", self.registration.scope).href,
    }),
  );
});
