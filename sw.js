/* Service Worker for Shri Ramcharitmanas PWA
   - Precaches icons, manifest & Sundar Kand JSON for offline launch
   - The app shell (index.html) is NEVER precached and NEVER served
     from cache while the network works: every navigation fetches it
     fresh with cache:"no-store" (Sandeep's rule, Dec 24, 2026 —
     a refresh must always pick up the new version from the backend).
     The cached copy exists ONLY as an offline fallback: it is written
     after a successful network fetch and read only when the network
     fails or answers non-OK.
   - Stale-while-revalidate for Kand JSONs & Google Fonts
   - Cache-first with HTTP 206 Range-request support for offline audio */
const SHELL_CACHE = "ramcharitmanas-shell-v5"; /* v5 (Dec 24): the shell is never cached — index.html is no longer precached, and the navigate handler fetches it fresh with cache:"no-store". The v4 rule ("bump this on EVERY index.html change") is SUPERSEDED: the version only needs bumping when the precached asset set below changes. A changed sw.js still installs a new worker (the browser re-checks sw.js on every navigation, and _headers serves it no-cache), and activate() deletes the old cache. */
const DATA_CACHE = "ramcharitmanas-data-v1";
const AUDIO_CACHE = "ramcharitmanas-audio-v1";

const SHELL_ASSETS = [
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./favicon-32.png",
  "./sundarkand.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(
        SHELL_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => {})
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([SHELL_CACHE, DATA_CACHE, AUDIO_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Serve cached audio with byte-range (206) support so <audio> seeking works offline */
async function handleAudioRequest(request) {
  const cache = await caches.open(AUDIO_CACHE);
  const cached = await cache.match(request.url, { ignoreSearch: true });
  const rangeHeader = request.headers.get("range");
  if (cached) {
    if (!rangeHeader) return cached;
    const buf = await cached.arrayBuffer();
    const total = buf.byteLength;
    const m = /^bytes=(\d+)-(\d*)$/i.exec(rangeHeader);
    if (!m) return cached;
    const start = Math.min(Number(m[1]), Math.max(0, total - 1));
    const end = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
    const slice = buf.slice(start, end + 1);
    const headers = new Headers(cached.headers);
    headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
    headers.set("Content-Length", String(slice.byteLength));
    headers.set("Accept-Ranges", "bytes");
    return new Response(slice, { status: 206, statusText: "Partial Content", headers });
  }
  return fetch(request);
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const netPromise = fetch(request).then((res) => {
    if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);
  return cached || (await netPromise) || new Response("", { status: 504 });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  /* Live Share (Dec 23): /api/live/* is real-time host/viewer sync —
     never cache it, never serve it stale. Always network. */
  if (url.origin === self.location.origin && url.pathname.startsWith("/api/")) return;

  if (/\.(mp3|m4a|wav|ogg|aac)(\?|$)/i.test(url.pathname)) {
    event.respondWith(handleAudioRequest(req));
    return;
  }

  if (url.origin === self.location.origin && /\.json(\?|$)/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(req, DATA_CACHE));
    return;
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
    return;
  }

  /* Navigation / app shell (Dec 24, 2026 — Sandeep's rule: a refresh
     must always pick up the new version from the backend, never a
     cached copy). Network-first, and the network fetch bypasses the
     HTTP cache entirely (cache:"no-store") so no stale copy can be
     served even if an old response was stored under permissive
     headers, or the file is served from a host that ignores _headers
     (e.g. the legacy Workers fallback). The fresh response is still
     written into the shell cache, so the cached copy stays current —
     but it is read ONLY when the network fails or answers non-OK, i.e.
     genuine offline. */
  if (req.mode === "navigate" || (url.origin === self.location.origin && (url.pathname === "/" || url.pathname.endsWith("index.html")))) {
    event.respondWith(
      fetch(new Request(req, { cache: "no-store" })).then(async (res) => {
        if (res && res.ok) {
          const copy = res.clone();
          await caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        }
        const c = await caches.open(SHELL_CACHE);
        return (await c.match(req)) || (await c.match("./index.html")) || (await c.match("./")) || res;
      }).catch(async () => {
        const c = await caches.open(SHELL_CACHE);
        return (await c.match(req)) || (await c.match("./index.html")) || (await c.match("./")) || new Response("", { status: 504 });
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
  }
});
