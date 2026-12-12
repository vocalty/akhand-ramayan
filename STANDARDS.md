# Akhand Ramayan — STANDARDS (the rulebook)

Date: 2026-12-12. This file is the **single authority** for how the
Akhand Ramayan project is run from now on. If any other doc disagrees
with this file, this file wins — fix the other doc, do not improvise.
`STRUCTURE.md` is the layout/naming reference; `docs/DEPLOY.md` is the
deploy runbook. Both point here.

## (a) Source of truth — one place, one direction

- **GitHub is the source of truth: `vocalty/akhand-ramayan`, branch
  `main`.** All code, Kand data, structure, and docs live there.
  The local staging copy is `~/workspace/akhand-ramayan-github/`;
  the deploy working copy is `~/workspace/ramayan-dev-deploy/`.
  The two local copies must hold the same rulebook files
  (`STANDARDS.md`, `STRUCTURE.md`, `README.md`, `docs/DEPLOY.md`).
- **Cloudflare Pages auto-deploys from `main`.** A push to `main` is
  a deploy. There is no separate "upload to Cloudflare" step in the
  normal flow.
- **Live URLs:**
  - Pages (current, auto-deployed): **https://akhand-ramayan.pages.dev/** (verified Dec 12, 2026)
  - Workers (legacy): `https://fragrant-term-c9fb.newssandeep.workers.dev/`
    — kept live until the Pages URL is verified, then retired as the
    primary link. It is a fallback, not a second source.
- **Never edit live files directly.** No editing in the Cloudflare
  dashboard, no direct upload of a lone `index.html`, no hand-edit
  on the live site. Every change goes: local edit → verify →
  commit → push to GitHub `main` → Pages auto-deploys → verify live.
- **Never copy-paste between places.** Do not paste file contents
  between chat, the artifact preview, Cloudflare, and GitHub.
  Files move by commit/push/pull only. The artifact copy
  (`~/workspace/your_files/akhand-ramayan-user-app/`) is a mirror
  of `index.html`, not a second source — it is refreshed from the
  GitHub file, never the other way round.
- **No push/deploy without Sandeep's approval** for anything that
  changes the live site. Prepare files locally first; push only
  after he approves. (Applies to Muse as well as to any helper.)

## (b) Folder structure

Deploy root stays flat — see `STRUCTURE.md` §1 for why
(`sw.js` must be at the site root; nesting breaks the PWA).

```
<repo root = deploy root>
├── index.html, sundarkand.json, manifest.webmanifest, sw.js
├── icon-192.png, icon-512.png, icon-maskable-512.png, icon.svg,
│   apple-touch-icon.png, favicon-32.png   # root icons
├── STANDARDS.md, STRUCTURE.md, README.md  # rulebook + layout + overview
├── wrangler.toml, .assetsignore           # legacy Workers fallback config
├── kands/        # <kand>-kand.json datasets + README.md (status)
├── docs/         # DEPLOY.md, CHANT-TEST.md — never deployed
├── scripts/      # deploy.sh, deploy.bat — legacy fallback only
├── assets/audio/ # future recordings
└── archive/      # backups/ + releases/ — never deployed
```

Production/dataset work lives in `~/workspace/ramayan-production/`
(not in the repo, not deployed) and is copied into the repo only
when verified — see (e).

## (c) Naming conventions

| Thing | Rule | Example |
|---|---|---|
| All files & folders | kebab-case, lowercase, no spaces | `bal-kand.json`, `chant-test.md` |
| Kand data files | `<kand>-kand.json` | `bal-kand.json`, `uttar-kand.json` |
| Kand IDs in JSON | `<XX>-<nnn>` (2-letter Kand code) | `SK-009`, `BK-001`, `UK-874` |
| Icons | `icon-<size>.png`, `icon-maskable-<size>.png` | `icon-192.png`, `icon-512.png` |
| Audio (future) | `<kand>-kand-<chapter>.mp3` | `sundarkand-chapter-01.mp3` |
| Backups | `index.html.bak-YYYYMMDD-<label>` | `index.html.bak-20261212-karaoke` |
| Release zips | `ramayan-app-final-YYYY-MM-DD.zip` | `ramayan-app-final-2026-12-12.zip` |
| Dates in names | `YYYY-MM-DD` (`YYYYMMDD` only in backup suffixes) | — |
| Docs | `UPPER-KEBAB.md` for guides | `DEPLOY.md`, `CHANT-TEST.md` |
| Never | spaces, `index (1).html`, `final-final`, two index files | — |

One `index.html` only, at the deploy root. A new version replaces
it in place; the previous version is first backed up to
`archive/backups/` with a dated `.bak-` suffix.

## (d) Commit rules

- **One change per commit, one clear message** stating what changed
  and why, e.g. `Add kands/bal-kand.json (1,955 verses, verified)`.
  Never bundle an app change, a dataset, and a doc rewrite in one
  commit.
- **Verify before push** — run the checklist in (g). A failing
  check blocks the push.
- **No secrets, ever.** No passwords, tokens, API keys, OTPs,
  verification codes, or account IDs in any committed file, commit
  message, or issue. Cloudflare/GitHub logins stay in the Secure
  Vault; first-time logins and 2FA are Sandeep's.
- **No invented verse text.** See (e).
- **Never rewrite history.** No force-push, no deleting commits,
  no deleting the repo. Mistakes are fixed with a new commit.
- **Keep the rulebook in sync.** If a change alters the structure,
  naming, or deploy flow, update `STANDARDS.md` (and
  `STRUCTURE.md` / `docs/DEPLOY.md` if they describe it) in the
  same change — before pushing.

## (e) Kand data rules

- **Schema:** every Kand file follows `sundarkand.json` exactly:
  per verse `id, sequence, type, number, sub_number,
  text_devanagari, meaning_hindi, meaning_source,
  transliteration_roman, meaning_english` (+ `doha_label` on
  multi-verse doha positions). `number` = the numbered doha group;
  opening shlokas are `number: 0`. Transliteration is programmatic
  IAST unless a file says otherwise.
- **Sources recorded.** Every Kand file / its notes record the
  primary source and cross-checks. Verse text is Tulsidas (16th c.,
  public domain), Gita Press-collated. **No verse text is ever
  invented to fill a count or a gap** — a gap stays a gap, recorded
  in `kands/README.md`, until real source text is found.
- **Partial Kands are labelled, never shipped as complete.**
  A file marked PARTIAL (Ayodhya parts, Lanka prefix) must not be
  treated as a complete Kand; the app shows "data not added yet"
  for unready Kands. Do not ship Ayodhya part files as
  `ayodhya-kand.json`.
- **Counts in `kands/README.md`.** Every Kand's verse/doha count
  and status (Complete / Partial + what is missing) is recorded
  there, and updated in the same commit as the data file.
- **Flow:** build in `ramayan-production/kands/` → verify (g) →
  copy the verified file to the repo `kands/` → commit → push →
  Pages deploys → test the Kand live.

## (f) Deploy flow (the only normal flow)

1. Edit locally (in `~/workspace/akhand-ramayan-github/`).
2. Run the pre-push checklist (g).
3. Commit (d) and push to GitHub `main` — **only after Sandeep
   approves the change**.
4. Cloudflare Pages auto-deploys from `main` (no build step;
   static site, output directory = repo root).
5. Verify the live Pages URL (see `docs/DEPLOY.md`).
6. Tell Sandeep: what changed, the live URL, and what to test.

If Pages does not deploy, see `docs/DEPLOY.md` — do not fall back
to a manual upload without saying so, and do not edit the live
site directly to "fix it quickly".

## (g) Testing checklist — before any push

- [ ] `node --check` (or equivalent) clean on `sw.js` and the app
      script in `index.html`; `manifest.webmanifest` parses as JSON.
- [ ] Every changed JSON file parses; IDs unique and sequential;
      no empty text fields; no duplicate verse texts.
- [ ] Verse counts match the Kand totals recorded in
      `kands/README.md`; any count difference vs a cross-check
      source is recorded as a caveat, not silently adjusted.
- [ ] 10 spot-checks of changed verses against the source
      (Devanagari text + meaning).
- [ ] `index.html` loads locally (local HTTP serve): app renders,
      search/jump works, Kand list shows the right ready/not-ready
      state for every Kand.
- [ ] Chant Along matching still works as specified (sequence-only:
      2 words tentative, 3 strong, 4 locked; never backwards;
      tap-to-resync) — see `docs/CHANT-TEST.md`.
- [ ] iPhone check on the live URL after deploy (Safari): verses
      render, Chant Along listens, settings persist.
- [ ] No file that must never deploy is in the deploy set
      (`archive/`, `docs/`, `scripts/`, `*.md`, `*.zip`, `*.bak-*`).

## (h) What NOT to do

- No direct Cloudflare edits or manual uploads as a routine
  (legacy Workers/Wrangler flow is fallback only — `docs/DEPLOY.md`).
- No deleting history, files, or drafts to "tidy up" — archive
  instead (see (c) backups; Gmail drafts are Sandeep's — do not
  touch them).
- No nesting the PWA files (`index.html`, `sw.js`, manifest,
  icons, `sundarkand.json`) into subfolders.
- No invented verse text, no invented counts, no invented URLs.
- No second `index.html`, no `final-final` files, no spaces in
  file names.
- No secrets in the repo, in any form.
- No pushing to `main` without the checklist in (g) and
  Sandeep's approval.
