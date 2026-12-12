# Ramayan project — standard structure & naming conventions

> **Authority: `STANDARDS.md` is the single rulebook for this
> project.** This file is its layout/naming reference. If the two
> ever disagree, `STANDARDS.md` wins — fix this file, do not improvise.

Date: 2026-12-12. Applies to the whole Ramayan project
(`ramayan-dev-deploy/` = deploy project root,
`ramayan-production/` = production/dataset work).
Source of truth: GitHub `vocalty/akhand-ramayan`, branch `main`;
Cloudflare Pages auto-deploys from `main` — see `STANDARDS.md` (a)/(f)
and `docs/DEPLOY.md`. The Workers URL is legacy fallback only.

## 1. The one decision that shapes everything

**The deploy root stays flat.** The files a PWA needs at the site
root stay at the folder root of `ramayan-dev-deploy/`:

- `index.html` — the app shell; served at `/`
- `sw.js` — **must** be at the site root: a service worker's scope
  is its own directory, so a nested `sw.js` could not control the
  whole site or cache the shell offline
- `manifest.webmanifest` — icon paths in it are relative to the
  manifest; moving it (or the icons) means rewriting every path
- `sundarkand.json` — fetched by the app as `./sundarkand.json`
- Icons (`icon-*.png`, `icon.svg`, `apple-touch-icon.png`,
  `favicon-32.png`) — referenced root-relative from `index.html`
  and the manifest

Moving any of these into `app/` / `assets/` / `config/` would
require rewriting the app, the manifest, and the service worker,
re-testing install/offline on a real device, and would desync the
Cloudflare upload already in progress (Dec 12, 2026). So the
standard is: **deploy root = public folder**. Organisation happens
*around* it, in the folders below. This is the normal layout for
a static PWA (the same reason most static sites keep `index.html`
and `sw.js` at the root).

## 2. Final tree

```
~/workspace/ramayan-dev-deploy/          # PROJECT ROOT + DEPLOY ROOT
├── index.html                          # app (live file; update often)
├── sundarkand.json                     # Kand 5 data, 343 verses
├── kands/                              # other Kand datasets (shipped)
│   ├── README.md                       # status per Kand (never uploaded)
│   ├── bal-kand.json                   # ← when ready
│   ├── ayodhya-kand.json
│   ├── aranya-kand.json
│   ├── kishkindha-kand.json
│   ├── lanka-kand.json
│   └── uttar-kand.json
├── manifest.webmanifest
├── sw.js
├── icon-192.png                        # diya icons — root, see §1
├── icon-512.png
├── icon-maskable-512.png
├── icon.svg
├── apple-touch-icon.png
├── favicon-32.png
├── wrangler.toml                       # LEGACY Workers fallback config (see STANDARDS.md (a))
├── .assetsignore                       # upload exclusions (legacy Wrangler)
├── README.md                           # project overview (this folder)
├── STANDARDS.md                        # THE RULEBOOK — authority over this file
├── STRUCTURE.md                        # this file
├── docs/                               # never uploaded
│   ├── DEPLOY.md                       # deploy steps
│   └── CHANT-TEST.md                   # Chant Along test plan
├── scripts/                            # never uploaded
│   ├── deploy.sh                       # Mac/Linux legacy fallback deploy
│   └── deploy.bat                      # Windows legacy fallback deploy
├── assets/
│   └── audio/                          # future recordings (empty now)
│       └── README.md                   # audio file naming (see §4)
└── archive/                            # never uploaded
    ├── backups/                        # index.html.bak-YYYYMMDD-<label>
    └── releases/                       # dated release zips

~/workspace/ramayan-production/         # PRODUCTION / DATASET WORK (not deployed)
├── README.md, GENERATION-PLAN.md, STYLE-TARGET.md, …
├── sundarkand.json                     # canonical Sundar Kand dataset
├── kands/                              # Kand datasets being built
│   ├── bal-kand.json / kishkindha-kand.json / lanka-kand.json …
│   ├── *-notes.md, build_<kand>.py, *-raw.tsv
├── voice/ voice-cc0/ voice-kavita/     # voice references (local only)
├── colab-upload/                       # Colab notebook + upload set
└── test5-received/ doha-v2-received/ … # received test audio

~/workspace/your_files/akhand-ramayan-user-app/
└── akhand-ramayan-user-app.html        # mirror copy of index.html (artifact source)
```

## 3. Naming conventions

| Thing | Rule | Example |
|---|---|---|
| All files & folders | kebab-case, lowercase, no spaces | `chant-test.md`, `bal-kand.json` |
| Kand data files | `<kand>-kand.json` | `bal-kand.json`, `kishkindha-kand.json` |
| Kand ids inside JSON | `<XX>-<nnn>` (2-letter Kand code) | `SK-009`, `BK-001` |
| Icons | `icon-<size>.png`, `icon-maskable-<size>.png` | `icon-192.png`, `icon-512.png` |
| Audio (future) | `<kand>-kand-<nnn>.mp3` or chapter files | `sundarkand-chapter-01.mp3` |
| Backups | `index.html.bak-YYYYMMDD-<label>` | `index.html.bak-20261212-karaoke` |
| Release zips | `ramayan-app-final-YYYY-MM-DD.zip` | `ramayan-app-final-2026-12-12.zip` |
| Dates in file names | `YYYY-MM-DD` (or `YYYYMMDD` in backup suffixes) | — |
| Docs | `UPPER-KEBAB.md` for guides, kebab-case otherwise | `DEPLOY.md`, `CHANT-TEST.md` |
| Never | spaces, `index (1).html`, `final-final`, duplicate index files | — |

One `index.html` only, at the deploy root. New versions replace
it in place; the previous version goes to `archive/backups/` with
a dated `.bak-` suffix first. No second index file anywhere in
the deploy folder.

## 4. What gets deployed (and what never does)

Deployed by Pages from the repo root: `index.html`,
`sundarkand.json`, `kands/*.json`, `manifest.webmanifest`,
`sw.js`, all root icons. (Pages serves the repo root as-is; the
legacy Wrangler upload used the same set — see `.assetsignore`.)

Never deployed: `archive/`, `docs/`, `scripts/`, `*.md`, `*.zip`,
`*.bak-*`, `wrangler.toml`, `node_modules`, `.wrangler/`.

`assets/audio/` is empty today. When recordings land, audio files
go there as `<kand>-kand-<chapter>.mp3` (or the single-file name
the app expects — check `KAND_AUDIO` in `index.html` first), and
`sw.js` already handles Range (206) requests for offline audio.

## 5. Deploy from the new structure

Normal deploy (see `STANDARDS.md` (f) and `docs/DEPLOY.md`):
push to GitHub `main` → Cloudflare Pages auto-deploys. No command.

Legacy fallback only — one Wrangler command, from the project root:

```sh
npx wrangler login        # first time only
./scripts/deploy.sh       # Mac/Linux
scripts\deploy.bat        # Windows (double-click)
npx wrangler deploy       # any computer, from the project root
```

The scripts `cd` to the project root themselves, so they also
work when run from inside `scripts/`. `wrangler.toml` stays at
the root (Wrangler looks for it in the working directory) with
`[assets] directory = "./"`. Use this fallback only if Pages
auto-deploy is broken, and say so when you do.

## 6. Kand data flow (so a new Kand doesn't break the app)

1. Build in `ramayan-production/kands/` as `<kand>-kand.json`
   (schema = `sundarkand.json`: id, type, number, Devanagari,
   Hindi meaning, transliteration, English meaning).
   Record sources; never invent verse text — see `STANDARDS.md` (e).
2. Verify: JSON parses, verse counts match the Kand totals,
   no duplicate ids, no empty text, 10 spot-checks vs source.
   Update the status/counts in `kands/README.md` in the same change.
3. Copy the verified file to the repo `kands/` (and to
   `ramayan-dev-deploy/kands/` locally).
   The app already lists `kands/<kand>-kand.json` in its Kand
   loader; Sundar Kand stays embedded in `index.html` plus
   `./sundarkand.json` for English meanings.
4. Run the pre-push checklist (`STANDARDS.md` (g)), commit, and
   push to GitHub `main` after Sandeep approves; Pages auto-deploys.
   Test the new Kand on the live site (tap it on the main screen —
   unready Kands show "data not added yet" instead of breaking).
   Partial Kands are never shipped as complete.
