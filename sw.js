const key = "cosmos-3";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) =>
        c.addAll([
          "./",
          "index.html",
          "astro.js",
          "land.js",
          "model.js",
          "catalog.js",
          "app.js",
          "views.js",
          "LICENSE-stars.txt",
          "README.md",
        ].map((url) => new Request(url, { cache: "reload" }))),
      ),
  );
self.onfetch = (e) =>
  e.respondWith(
    caches
      .open(key)
      .then((c) => c.match(e.request))
      .then((r) => r || fetch(e.request)),
  );
