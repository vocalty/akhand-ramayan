# Deploying the Ramayan PWA — one command

Live site: https://fragrant-term-c9fb.newssandeep.workers.dev/
Folder: the project root (`ramayan-dev-deploy`) — it holds everything
the site needs. Layout and naming rules: `../STRUCTURE.md`.
Deploy files (index, data, icons, service worker) stay at the
folder root — see STRUCTURE.md §1 for why they must not be nested.

## What you need on your computer (one time)

1. **Node.js** (version 18 or newer). Check with: `node --version`
   - Mac: install from https://nodejs.org (the LTS version).
   - Windows: install from https://nodejs.org (the LTS version).
2. **This folder** on your computer, with the new `index.html` in it.
   (When Muse sends you a new `index.html`, just replace the old one in
   this folder. Everything else — icons, `sundarkand.json`, `manifest`,
   `sw.js` — stays as it is. You do **not** re-upload them by hand.)

No passwords or tokens go in any file here. The login below is done
in your own browser, on Cloudflare's own page.

## First time only — log in (2 minutes)

Open a terminal in this folder and run:

```sh
npx wrangler login
```

- A browser window opens on Cloudflare's site. Sign in with
  **newssandeep@gmail.com** (the account the site already lives on).
- Click **Allow**. The terminal will say you are logged in.
- This stays logged in on that computer, so you do it once, not
  every time. (If it ever asks again months later, just repeat it.)

If `npx` is not found, Node.js is not installed yet — install it
from https://nodejs.org and try again. The first `npx` run downloads
Wrangler (about a minute); later runs are fast.

## Every update — one command

From this folder, run:

- **Mac:** `./scripts/deploy.sh`
- **Windows:** double-click `scripts\deploy.bat` (or type `scripts\deploy.bat` in the terminal)

or, on any computer, the same thing by hand:

```sh
npx wrangler deploy
```

That's it. Wrangler compares every file with the live site and
uploads **only the files that changed** — usually just `index.html`.
Unchanged files (icons, `sundarkand.json`, `sw.js`, manifest) are
skipped by Cloudflare. The whole site is replaced in one go, so
visitors never see a half-updated site.

Wait for the line that says the deploy succeeded and shows the
`https://fragrant-term-c9fb.newssandeep.workers.dev/` address, then
open the site. On your phone, pull down to refresh (or close and
reopen the page) to get the new version — the service worker can
hold the old one for a moment.

## What is in this folder

| File | What it is | Changes? |
|---|---|---|
| `index.html` | The whole app | Often — this is what Muse updates |
| `sundarkand.json` | All 343 Sundarkand verses | Rarely |
| `kands/*.json` | Other Kand datasets, when ready | Rarely |
| `manifest.webmanifest` | PWA name, icons, theme colour | Rarely |
| `sw.js` | Service worker (offline + install) | Rarely |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`, `icon.svg` | Diya icons | Almost never |
| `wrangler.toml` | Deploy settings (Worker name, assets folder) | Almost never |
| `.assetsignore` | Tells Wrangler not to upload backups/docs | Never |
| `scripts/deploy.sh` / `scripts/deploy.bat` | The one-command deploy | Never |
| `docs/CHANT-TEST.md` | How to test Chant Along | Never uploaded |
| `archive/backups/index.html.bak-*`, `archive/releases/*.zip` | Backups / old releases | Never uploaded |

## If something goes wrong

- **"Not logged in" / login expired:** run `npx wrangler login` again.
- **"Worker name already taken" / wrong account:** make sure you
  signed in as **newssandeep@gmail.com**, not another account.
- **Site shows the old version:** hard-refresh — iPhone Safari:
  close the tab and reopen the link; Chrome: hold the refresh
  button and choose "Hard Reload". The service worker caches the
  old page briefly.
- **A file is missing after deploy:** check it is in this folder.
  Only files in this folder are uploaded. (Backups and `.md` files
  are deliberately left out by `.assetsignore`.)

## What Muse verified (Dec 12, 2026)

- `wrangler.toml` is valid; `npx wrangler deploy --dry-run`
  passed without logging in or touching the live site.
- Wrangler version checked on this machine: **4.173.1**
  (via `npx`; not installed globally, no sudo needed).
- Nothing was deployed and no login/token was stored.
