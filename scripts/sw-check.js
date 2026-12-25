/* Node-level check for the Ramayan service worker (sw.js) + _headers.
   The SW cannot run in jsdom, so this file executes the real sw.js
   in a vm sandbox with stubbed Cache Storage / fetch / Request /
   Response and drives its install / activate / fetch handlers.
   It proves, behaviourally (not just by reading the source):
     1. install does NOT precache the app shell (./ or ./index.html);
     2. a navigation fetches fresh with cache:"no-store" and returns
        the network copy even when a stale copy sits in the cache;
     3. a navigation falls back to the cached copy only when the
        network fails or answers non-OK (genuine offline);
     4. activate deletes the old shell-v4 cache;
     5. _headers has no-cache rules for /, /index.html and /sw.js,
        and sets Cache-Control for nothing else (data/audio stay
        cached by the SW, per the product rule).
   Run: node scripts/sw-check.js        (exit 0 = all checks pass)
   Also run from the harness as test C5. No dependencies, node 18+. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DIR = path.resolve(__dirname, "..");
const SW_SRC = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const SCOPE = "https://akhand-ramayan.pages.dev/";

/* ---- stubs ---- */
class FakeRequest {
  constructor(input, init) {
    init = init || {};
    if (typeof input === "string") {
      this.url = new URL(input, SCOPE).href;
      this.method = init.method || "GET";
      this.headers = new Headers(init.headers);
      this.mode = init.mode || "cors";
      this.cache = init.cache || "default";
    } else {
      this.url = input.url;
      this.method = input.method || "GET";
      this.headers = input.headers instanceof Headers ? input.headers : new Headers(input.headers);
      this.mode = input.mode || "cors";
      this.cache = init.cache || input.cache || "default";
    }
  }
  clone() { return new FakeRequest(this); }
}
class FakeResponse {
  constructor(body, init) {
    init = init || {};
    this._body = body === undefined || body === null ? "" : String(body);
    this.status = init.status === undefined ? 200 : init.status;
    this.ok = this.status >= 200 && this.status < 300;
    this.statusText = init.statusText || "";
    this.headers = init.headers instanceof Headers ? init.headers : new Headers(init.headers);
  }
  async text() { return this._body; }
  async arrayBuffer() { return new TextEncoder().encode(this._body).buffer; }
  clone() { return new FakeResponse(this._body, { status: this.status, statusText: this.statusText, headers: this.headers }); }
}
class FakeCache {
  constructor() { this.store = new Map(); }
  _key(input) { return new URL(input.url || input, SCOPE).href; }
  async match(input) { return this.store.get(this._key(input)) || undefined; }
  async put(input, res) { this.store.set(this._key(input), res); }
  async add(input) {
    const req = input instanceof FakeRequest ? input : new FakeRequest(input);
    const res = await fetchStub(req);
    if (res && res.ok) await this.put(req, res);
  }
  async keys() { return [...this.store.keys()]; }
}

const cacheStores = new Map();
const cachesStub = {
  async open(name) {
    if (!cacheStores.has(name)) cacheStores.set(name, new FakeCache());
    return cacheStores.get(name);
  },
  async keys() { return [...cacheStores.keys()]; },
  async delete(name) { return cacheStores.delete(name); },
};

let fetchImpl = async () => new FakeResponse("asset", { status: 200 });
const fetchCalls = [];
async function fetchStub(input) {
  const req = input instanceof FakeRequest ? input : new FakeRequest(input);
  fetchCalls.push(req);
  return fetchImpl(req);
}

const listeners = {};
const selfStub = {
  location: new URL(SCOPE + "sw.js"),
  addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
  skipWaiting() {},
  clients: { claim() { return Promise.resolve(); } },
};

const sandbox = {
  self: selfStub, caches: cachesStub, fetch: fetchStub,
  Request: FakeRequest, Response: FakeResponse,
  Headers, URL, console,
};
vm.createContext(sandbox);
vm.runInContext(SW_SRC, sandbox);

async function dispatch(type, event) {
  for (const fn of listeners[type] || []) await fn(event);
  return event;
}
function waitEvent() {
  const ev = { _p: null, waitUntil(p) { this._p = p; } };
  return ev;
}
async function dispatchFetch(req) {
  const ev = { request: req, _p: null, respondWith(p) { this._p = p; } };
  await dispatch("fetch", ev);
  return ev._p;
}

/* ---- checks ---- */
const results = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log("  PASS " + name); }
  catch (e) { results.push({ name, ok: false }); console.log("  FAIL " + name + " — " + (e && e.message)); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); }

async function main() {
  console.log("== sw-check: service worker + _headers ==");

  await check("C-sw1 install precaches NO app shell (./ or ./index.html)", async () => {
    const ev = waitEvent();
    await dispatch("install", ev);
    await ev._p;
    const cache = await cachesStub.open("ramcharitmanas-shell-v5");
    const keys = await cache.keys();
    assert(keys.length === 8, "expected 8 precached assets, got " + keys.length + ": " + keys.join(", "));
    assert(!keys.some((k) => k === SCOPE || k.endsWith("/index.html")), "shell must not be precached: " + keys.join(", "));
    assert(keys.some((k) => k.endsWith("/manifest.webmanifest")), "manifest must still be precached");
    assert(keys.some((k) => k.endsWith("/sundarkand.json")), "sundarkand.json must still be precached");
  });

  await check("C-sw2 navigation returns the fresh network copy, never the stale cache", async () => {
    const cache = await cachesStub.open("ramcharitmanas-shell-v5");
    await cache.put(new FakeRequest(SCOPE), new FakeResponse("OLD", { status: 200 }));
    fetchCalls.length = 0;
    fetchImpl = async () => new FakeResponse("NEW", { status: 200 });
    const res = await dispatchFetch(new FakeRequest(SCOPE, { mode: "navigate" }));
    assert(res && (await res.text()) === "NEW", "nav must return the fresh copy, got: " + (res && await res.clone().text()));
    assert(fetchCalls.length === 1 && fetchCalls[0].cache === "no-store",
      "nav fetch must bypass the HTTP cache (cache:no-store), got: " + (fetchCalls[0] && fetchCalls[0].cache));
    const now = await cache.match(new FakeRequest(SCOPE));
    assert(now && (await now.text()) === "NEW", "cache must be refreshed with the new copy for offline fallback");
  });

  await check("C-sw3 navigation falls back to cache only when the network fails", async () => {
    const cache = await cachesStub.open("ramcharitmanas-shell-v5");
    await cache.put(new FakeRequest(SCOPE), new FakeResponse("OLD", { status: 200 }));
    fetchImpl = async () => { throw new Error("offline"); };
    const res = await dispatchFetch(new FakeRequest(SCOPE, { mode: "navigate" }));
    assert(res && (await res.text()) === "OLD", "offline nav must serve the cached fallback, got: " + (res && await res.clone().text()));
  });

  await check("C-sw4 navigation falls back to cache on a non-OK network answer", async () => {
    const cache = await cachesStub.open("ramcharitmanas-shell-v5");
    await cache.put(new FakeRequest(SCOPE + "index.html"), new FakeResponse("OLD", { status: 200 }));
    fetchImpl = async () => new FakeResponse("server error", { status: 500 });
    const res = await dispatchFetch(new FakeRequest(SCOPE + "index.html", { mode: "navigate" }));
    assert(res && (await res.text()) === "OLD", "500 nav must serve the cached fallback, got: " + (res && await res.clone().text()));
  });

  await check("C-sw5 offline with no cached copy answers 504 (never a stale guess)", async () => {
    cacheStores.delete("ramcharitmanas-shell-v5");
    await cachesStub.open("ramcharitmanas-shell-v5");
    fetchImpl = async () => { throw new Error("offline"); };
    const res = await dispatchFetch(new FakeRequest(SCOPE, { mode: "navigate" }));
    assert(res && res.status === 504, "no cache + no network must be 504, got: " + (res && res.status));
  });

  await check("C-sw6 activate deletes the old shell-v4 cache", async () => {
    await cachesStub.open("ramcharitmanas-shell-v4");
    const ev = waitEvent();
    await dispatch("activate", ev);
    await ev._p;
    const keys = await cachesStub.keys();
    assert(!keys.includes("ramcharitmanas-shell-v4"), "v4 cache must be deleted on activate: " + keys.join(", "));
    assert(keys.includes("ramcharitmanas-shell-v5"), "v5 cache must survive activate: " + keys.join(", "));
  });

  await check("C-sw7 _headers: no-cache for /, /index.html, /sw.js — and nothing else", async () => {
    const text = fs.readFileSync(path.join(DIR, "_headers"), "utf8");
    const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter((b) => b && !b.startsWith("#"));
    const rules = {};
    for (const b of blocks) {
      const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
      const url = lines[0];
      for (const l of lines.slice(1)) {
        const m = /^([^:]+):\s*(.+)$/.exec(l);
        assert(m, "bad header line in _headers: " + l);
        (rules[url] = rules[url] || {})[m[1]] = m[2];
      }
    }
    for (const u of ["/", "/index.html", "/sw.js"]) {
      assert(rules[u] && rules[u]["Cache-Control"] === "no-cache",
        u + " must have exactly 'Cache-Control: no-cache', got: " + JSON.stringify(rules[u]));
    }
    const cacheUrls = Object.keys(rules).filter((u) => rules[u]["Cache-Control"]);
    assert(cacheUrls.length === 3, "Cache-Control must be set on exactly 3 paths (shell only), got: " + cacheUrls.join(", "));
    const nonComment = text.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
    assert(!/no-store/.test(nonComment), "_headers rules must not use no-store (no-cache already guarantees freshness)");
  });

  await check("C-sw8 sw.js says shell-v5 and precaches no index.html", async () => {
    assert(/SHELL_CACHE = "ramcharitmanas-shell-v5"/.test(SW_SRC), "SHELL_CACHE must be v5");
    const assets = /const SHELL_ASSETS = \[([\s\S]*?)\];/.exec(SW_SRC);
    assert(assets, "SHELL_ASSETS block not found");
    assert(!/"\.\/"/.test(assets[1]) && !/"\.\/index\.html"/.test(assets[1]),
      "SHELL_ASSETS must not list ./ or ./index.html");
    assert(/new Request\(req, \{ cache: "no-store" \}\)/.test(SW_SRC),
      "nav fetch must use cache:\"no-store\"");
  });

  const failed = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed" +
    (failed.length ? " — FAILED: " + failed.map((r) => r.name).join("; ") : ""));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => { console.error("SW-CHECK ERROR: " + (e && e.stack || e)); process.exit(2); });
