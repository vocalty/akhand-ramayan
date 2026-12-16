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
   no never-deploy files in the deploy set.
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
| `sundarkand.json` | All 343 Sundarkand verses | Rarely |
| `kands/*.json` | All 7 Kand datasets (Bal 1,955 · Ayodhya 1,649 · Aranya 356 · Kishkindha 193 · Sundar 343 · Lanka 803 · Uttar 874 = 6,173 verses), verified complete | Rarely |
| `manifest.webmanifest` | PWA name, icons, theme colour | Rarely |
| `sw.js` | Service worker (offline + install) | Rarely |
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
- **Site shows the old version:** hard-refresh — iPhone Safari:
  close the tab and reopen the link; Chrome: hold the refresh
  button and choose "Hard Reload". The service worker caches the
  old page briefly.
- **A file is missing after deploy:** check it is committed in
  the repo at the right path (root, or `kands/`). Only committed
  files deploy. Backups, docs, and scripts are deliberately not
  part of the site.
- **Wrong account / wrong repo:** the Pages project must be
  connected to `vocalty/akhand-ramayan`, branch `main`, on the
  Cloudflare account for **newssandeep@gmail.com**.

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
