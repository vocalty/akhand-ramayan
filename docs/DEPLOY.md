# Deploying the Ramayan PWA — GitHub → Cloudflare Pages (auto)

> **Authority: `../STANDARDS.md`.** This is the runbook for the
> deploy flow in `STANDARDS.md` (f). If this file disagrees with
> `STANDARDS.md`, `STANDARDS.md` wins.

- **Source of truth:** GitHub `vocalty/akhand-ramayan`, branch `main`.
- **Live site (Pages, auto-deployed):** **https://akhand-ramayan.pages.dev/** (verified Dec 12, 2026)
- **Legacy live site (Workers, fallback only):**
  `https://fragrant-term-c9fb.newssandeep.workers.dev/` — kept live
  as a fallback; Pages is the primary link.
- **Layout and naming rules:** `../STRUCTURE.md`.
- Deploy files (index, data, icons, service worker) stay at the
  folder root — see `STRUCTURE.md` §1 for why they must not be nested.

## The normal flow — push, and it deploys itself

There is no upload step any more. Cloudflare Pages watches the
GitHub repo and deploys every push to `main` automatically
(no build command; static site; output directory = repo root).

1. **Edit locally** in `~/workspace/akhand-ramayan-github/`
   (the staging copy of the repo).
2. **Run the pre-push checklist** — `STANDARDS.md` (g): JSON
   parses, verse counts match `kands/README.md`, 10 spot-checks
   on changed verses, app loads locally, chant matching works,
   no never-deploy files in the deploy set. **Cache rule (Dec 24,
   2026 — supersedes the old v4 rule): the shell is NEVER cached
   as a servable copy, so there is no `SHELL_CACHE` bump on an
   `index.html` change any more.** Freshness is guaranteed by two
   layers that must both stay intact: (a) `sw.js` fetches the
   shell with `cache: "no-store"` and never precaches it, and
   (b) `_headers` serves `/`, `/index.html` and `/sw.js` with
   `Cache-Control: no-cache`. Bump `SHELL_CACHE` only when the
   precached asset set in `sw.js` changes. `scripts/validate.py`
   fails the run if `_headers` is missing or wrong — run it
   before every push.
3. **Commit** — one change per commit, clear message
   (`STANDARDS.md` (d)).
4. **Push to GitHub `main` — only after Sandeep approves.**
   Pushing *is* deploying; there is no second confirmation.
5. **Wait for Pages** (usually 1–2 minutes). Check the Pages
   dashboard for the deployment: it should say the deploy
   succeeded and show the Pages URL.
6. **Verify live:** open the Pages URL on your phone (iPhone
   Safari) — verses render, all 7 Kands are listed and load, Chant
   Along listens, settings persist.
   Pull down / close and reopen the tab to get the new version —
   the service worker can hold the old one for a moment.
7. **Tell Sandeep** what changed, the live URL, and what to test.

## What is deployed

| File | What it is | Changes? |
|---|---|---|
| `index.html` | The whole app | Often — this is what updates most |
| `_headers` | Cache rules: `Cache-Control: no-cache` for `/`, `/index.html`, `/sw.js` (Dec 24, 2026 — Sandeep's rule: a refresh must always fetch the new version). Never remove it; `validate.py` fails the run if it is missing or wrong | Only when the cache policy changes |
| `functions/api/live/[[path]].js` | Pages Function: forwards `/api/live/*` to the LiveSession Durable Object | With Live Share changes |
| `live-sync-worker/` | The Durable Object Worker source (deployed separately — see below) | With Live Share changes |
| `sundarkand.json` | All 343 Sundarkand verses | Rarely |
| `kands/*.json` | All 7 Kand datasets (Bal 1,955 · Ayodhya 1,649 · Aranya 356 · Kishkindha 193 · Sundar 343 · Lanka 803 · Uttar 874 = 6,173 verses), verified complete | Rarely |
| `manifest.webmanifest` | PWA name, icons, theme colour | Rarely |
| `sw.js` | Service worker (offline + install) | When the worker logic or the precached asset set changes — the shell itself is fetched fresh with `cache: "no-store"` and is never precached, so an `index.html` change needs NO cache bump any more (rule in the checklist above) |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`, `icon.svg` | Diya icons | Almost never |
| `STANDARDS.md`, `STRUCTURE.md`, `README.md`, `docs/`, `scripts/`, `archive/` | Rulebook, docs, scripts, backups | **Never deployed** (Pages serves the site files; these are project files only) |

## If something goes wrong

- **Push went through but the site did not update:** check the
  Pages dashboard — is there a new deployment, and did it succeed?
  If Pages shows no new deployment, check the GitHub connection
  (Pages → Settings → Builds & deployments → GitHub) and that the
  push actually landed on `main`. Do not "fix it" by uploading
  files by hand — fix the connection, then push a small commit.
- **Pages deploy failed:** read the deploy log in the Pages
  dashboard; the error is usually a file problem (bad JSON, a
  missing file). Fix it locally, verify, commit, push again.
- **Site shows the old version:** the shell is never served from
  cache while the network works (Dec 24, 2026 rule), so check the
  layers in order. (1) Is `_headers` in the repo root and deployed?
  `curl -sI https://akhand-ramayan.pages.dev/ | grep -i cache-control`
  must show `no-cache` — if it does not, the file is missing from
  the deploy, not the app. (2) Is the live `sw.js` the new one?
  it must say `shell-v5` and fetch navigations with
  `cache: "no-store"`. (3) If both are right and a tab still shows
  the old app, that tab holds the old page in memory — close the
  tab completely and reopen the plain link; reloading the same tab
  is not enough for a tab that was restored from a suspended state.
  Note: the in-app browser (e.g. inside the Muse app) does not run
  service workers at all, so there the `_headers` layer is the one
  doing the work — a refresh revalidates, but a tab already open
  still needs one full close. Never "fix" this by removing
  `_headers` or re-precaching the shell.
- **A file is missing after deploy:** check it is committed in
  the repo at the right path (root, or `kands/`). Only committed
  files deploy. Backups, docs, and scripts are deliberately not
  part of the site.
- **Wrong account / wrong repo:** the Pages project must be
  connected to `vocalty/akhand-ramayan`, branch `main`, on the
  Cloudflare account for **newssandeep@gmail.com**.

## Live Share — one-time setup (Dec 23, 2026)

Live Share (host phone broadcasts, viewers follow at `?live=CODE`)
needs a Cloudflare Durable Object. The code is in the repo and rides
the normal push, but the Object itself must be created once, and the
Pages project must be told about it once. Until then the app works
fine for chanting on one phone, and Share live / viewer links say
plainly "live not set up yet" instead of pretending to share.

**Step 1 — deploy the Durable Object Worker (once).** From the
`live-sync-worker/` folder, with Node.js 18+:

```sh
cd live-sync-worker
npx wrangler login        # sign in as newssandeep@gmail.com, once
npx wrangler deploy       # creates the akhand-ramayan-live Worker + namespace
```

Two things learned Dec 23, 2026 — do not skip them:

- **Creating the Worker in the Cloudflare dashboard alone does NOT
  create the namespace.** The dashboard has no way to create a
  Durable Object namespace, and the picker stays empty ("No Durable
  Object found") even after the Worker is deployed there. The
  namespace is only provisioned by `wrangler deploy` with the
  binding + migration declared in `live-sync-worker/wrangler.toml`.
- **Free plan: the migration must use `new_sqlite_classes`, not
  `new_classes`.** With `new_classes` the deploy fails with
  "In order to use Durable Objects with a free plan, you must
  create a namespace using a `new_sqlite_classes` migration
  [code: 10097]". `wrangler.toml` already says `new_sqlite_classes`.
- **Login from a remote machine / VM:** plain `wrangler login`
  opens an OAuth link whose callback is `localhost:8976` on the
  machine running wrangler — a browser anywhere else cannot
  complete it, and the attempt times out after ~2 minutes. Use
  `npx wrangler login --device` instead: it prints a code and a
  verify URL; approve the code in any signed-in browser and the
  login completes. (Used Dec 23, 2026.)

Verify: `npx wrangler deploy` prints a success line with the Worker
name `akhand-ramayan-live` and the binding
`env.LIVE_SESSIONS (LiveSession) Durable Object`. (Local test Dec 23,
2026: `wrangler dev --local` + curl POST/GET and a WebSocket client
— state stored, broadcasts received, end signal works. Live deploy
Dec 23, 2026: version `a81605be`, `https://akhand-ramayan-live.newssandeep.workers.dev/`
answers 200 "Akhand Ramayan Live Share — ok".)

**Step 2 — bind it to the Pages project (once).** In the Cloudflare
dashboard, as **newssandeep@gmail.com**:

1. Workers & Pages → select the Pages project (**akhand-ramayan**).
2. Settings → Bindings → Add → **Durable Object**.
3. Variable name: `LIVE_SESSIONS`.
4. Durable Object namespace: select `akhand-ramayan-live` /
   class `LiveSession`.
5. Save, then redeploy the Pages project (any push to `main` does it;
   a binding only takes effect on a new deployment).

**Step 3 — verify live.** On two phones: host opens the site, taps
🎙 Chant Along, taps the mic, chants, taps **📡 Share live**, copies
the link. Viewer opens the link — it should show "🔴 Following live"
and move with the host. If the host sees "isn't set up yet", Step 1
or 2 is missing; if the viewer sees "session not found", the code in
the link is wrong or the host stopped sharing.

**How it works:** `functions/api/live/[[path]].js` forwards
`/api/live/<CODE>` (GET state / POST position) and
`/api/live/<CODE>/ws` (WebSocket) to the `LiveSession` object
(`live-sync-worker/src/index.js`), one instance per 6-letter code.
State is only `{kand, idx, type, updatedAt}` — no accounts, no
personal data. Sessions go stale 90 s after the host's last
heartbeat and end explicitly when the host stops sharing. The
service worker never caches `/api/*` (see `sw.js`).

## Legacy fallback only — manual Workers upload / Wrangler

Use this **only if Pages auto-deploy is broken**, and say so when
you do. It deploys the same files to the legacy Workers URL; it
does not update the Pages site, so the two can drift — re-sync by
fixing Pages, not by repeating manual uploads.

What you need on your computer (one time): **Node.js 18+**
(`node --version`; install the LTS from https://nodejs.org).

First time only, from the project root:

```sh
npx wrangler login
```

Sign in in the browser as **newssandeep@gmail.com**, click Allow.
(This stays logged in on that computer.)

Every fallback deploy, from the project root:

- **Mac:** `./scripts/deploy.sh`
- **Windows:** double-click `scripts\deploy.bat`
- **Any computer:** `npx wrangler deploy`

Wrangler uploads only the files that changed — usually just
`index.html`. Wait for the line that says the deploy succeeded
and shows the `https://fragrant-term-c9fb.newssandeep.workers.dev/`
address, then open the site.

- **"Not logged in" / login expired:** run `npx wrangler login` again.
- **"Worker name already taken" / wrong account:** make sure you
  signed in as **newssandeep@gmail.com**, not another account.

No passwords or tokens go in any file here. Logins are done in
your own browser, on Cloudflare's / GitHub's own pages.

## What was verified (Dec 12, 2026; READMEs refreshed Dec 16, 2026)

- `wrangler.toml` is valid; `npx wrangler deploy --dry-run`
  passed without logging in or touching the live site.
- Wrangler version checked on this machine: **4.173.1**
  (via `npx`; not installed globally, no sudo needed).
- The Workers site was deployed by direct upload on Dec 12, 2026
  and verified live (renders श्री रामचरितमानस, Sundar Kand, Shloka 1).
- The GitHub repo `vocalty/akhand-ramayan` holds the full project
  (app, Kand data, icons, docs, scripts). The Pages auto-deploy
  connection is live and verified: pushes to `main` deploy to
  https://akhand-ramayan.pages.dev/ (Dec 12, 2026, commits up to
  `bb839b2` — all 7 Kands, Chant Along for all Kands).
- Dec 16, 2026: root README, `kands/README.md`, `AUTOMATION.md`,
  and this file refreshed to the Dec 12 state (6,173 verses, Pages
  live); the stale "PART 1 ONLY" note in `kands/uttar-kand.json`
  was removed — the file has been merged complete since Dec 12.
