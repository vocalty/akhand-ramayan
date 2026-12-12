# Shri Ramcharitmanas — Akhand Ramayan PWA

Listen, read, and chant along with Shri Ramcharitmanas verse by verse.
Fully PWA — no store download, no login. Optional email/phone one-time
code unlocks offline chapter downloads (planned).

- **Live site:** Pages URL https://akhand-ramayan.pages.dev/ — see [docs/DEPLOY.md](docs/DEPLOY.md)
  (legacy Workers URL: https://fragrant-term-c9fb.newssandeep.workers.dev/)
- **Source of truth:** GitHub `vocalty/akhand-ramayan`, branch `main`.
  Cloudflare Pages auto-deploys from `main`. The rulebook is
  [STANDARDS.md](STANDARDS.md) — it wins over every other doc.
- **Status (Dec 12, 2026):** Sundar Kand complete (343 verses) with
  Chant Along (sequence matching: 2 words tentative / 3 strong /
  4 locked, karaoke word lighting, live interim follow). Other six
  Kands are being built as datasets — see `kands/README.md`.

## Project layout

This folder (`ramayan-dev-deploy/`) is the **project root and the
deploy root in one**. The live site is served from this folder, so
the PWA files that must live at the site root stay at the folder
root. Everything else is organised around them — see
[STRUCTURE.md](STRUCTURE.md) for the full layout and naming rules.

```
ramayan-dev-deploy/
├── index.html                 # the whole app (updated most often)
├── sundarkand.json            # 343 Sundar Kand verses (Sundar Kand is Kand 5)
├── kands/                     # other Kand datasets (<kand>-kand.json) — in progress
├── manifest.webmanifest       # PWA name, icons, theme
├── sw.js                      # service worker (offline + install)
├── icon-*.png / icon.svg      # diya icons (root — see STRUCTURE.md why)
├── wrangler.toml              # deploy settings (Worker name, assets folder)
├── .assetsignore              # what Wrangler must NOT upload
├── STANDARDS.md / STRUCTURE.md   # rulebook (authority) / layout + naming rules
├── docs/                      # DEPLOY.md, CHANT-TEST.md (never deployed)
├── scripts/                   # deploy.sh / deploy.bat (legacy fallback only)
├── assets/audio/              # future recordings (empty for now)
└── archive/                   # backups + old release zips (never uploaded)
```

## Deploy — push to GitHub, Pages auto-deploys

Normal flow: edit → verify (checklist in `STANDARDS.md` §g) →
commit → push to GitHub `main` (only after Sandeep approves) →
Cloudflare Pages auto-deploys → verify the live URL.
Full steps: [docs/DEPLOY.md](docs/DEPLOY.md).

Legacy fallback only (if Pages is broken): `npx wrangler login`
once as newssandeep@gmail.com, then `./scripts/deploy.sh`
(Mac) / double-click `scripts\deploy.bat` (Windows) /
`npx wrangler deploy` — deploys to the legacy Workers URL.

## Where the rest of the project lives

| Area | Location |
|---|---|
| Production work (datasets, TTS/Colab, voice tests, audio) | `~/workspace/ramayan-production/` |
| Kand datasets in progress (Bal, Kishkindha, Lanka, …) | `~/workspace/ramayan-production/kands/` |
| Artifact mirror of the app file | `~/workspace/your_files/akhand-ramayan-user-app/akhand-ramayan-user-app.html` |
| Sandeep's uploads (source files, zips) | `~/workspace/user/files/` |

## Naming rules (short version)

Kebab-case, no spaces, dated versions `YYYY-MM-DD`. Kand data:
`<kand>-kand.json` (e.g. `bal-kand.json`). Icons: `icon-<size>.png`.
Backups: `index.html.bak-YYYYMMDD-<label>`. Full rules in
[STRUCTURE.md](STRUCTURE.md).
