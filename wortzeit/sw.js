const version = "wortzeit-1.4.0";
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
            "style.css",
            "content.js",
            "grammar.js",
            "browse.js",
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
