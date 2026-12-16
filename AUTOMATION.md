# Automation — Akhand Ramayan

**Goal: no manual steps where automation can do it.**
One place to edit, one push, everything downstream happens by itself.

**Source of truth:** GitHub — [`vocalty/akhand-ramayan`](https://github.com/vocalty/akhand-ramayan), branch `main`.
**Live site (auto):** https://akhand-ramayan.pages.dev/ — Cloudflare Pages
project `akhand-ramayan` linked to the GitHub repo; every push to `main`
deploys automatically (verified live Dec 12, 2026).
**Live site (legacy fallback):** https://fragrant-term-c9fb.newssandeep.workers.dev/
— kept live as a fallback; updated only by manual upload / Wrangler.

## The automated flow — 5 steps

1. **Edit** a file in the repo (code, Kand data, docs) — locally or in GitHub.
2. **Validate locally:** `bash scripts/validate.sh` — must print
   `VALIDATION PASSED` before you push. Same script CI runs.
3. **Push to GitHub `main`.** That is the only manual action in the chain.
4. **GitHub Actions validates** (`.github/workflows/validate.yml`) on every
   push / PR to `main`. A failed check blocks the change from being trusted —
   fix it and push again. A green run means the data and the app are
   internally consistent.
5. **Cloudflare Pages auto-deploys** the new `main`. Verify the live URL loads, then tell Sandeep.

No copy-pasting files between folders, no manual Cloudflare upload, no
Wrangler run for routine updates. Wrangler (`scripts/deploy.sh`) stays only
as the legacy fallback for the Workers site.

## What is automated now

| Step | How |
|---|---|
| Kand data validation | `scripts/validate.py` — JSON parses; `total_verses` == verse count; `counts_by_type` == actual type counts; IDs unique, numeric suffix == `sequence`, sequence == position, one ID prefix per file; required text fields non-empty (`text_devanagari`, `meaning_hindi`, `transliteration_roman`, `meaning_english`); verse counts reported per file |
| JS syntax | `node --check` on `sw.js` and on the inline `<script>` in `index.html` |
| Reference check | Every `./`-relative file referenced by `index.html` / `manifest.webmanifest` / `sw.js` is checked against the repo; missing core files (app, manifest, icons, `sundarkand.json`) fail the run |
| CI on every push/PR | `.github/workflows/validate.yml` — runs `bash scripts/validate.sh` on `ubuntu-latest`, no dependencies, no secrets |
| Deploy | Cloudflare Pages auto-deploy from GitHub `main` (live since Dec 12, 2026 — not a GitHub Action, no token in the repo) |
| Offline / PWA shell | Service worker precaches the app shell + Sundarkand at the site root (see `STRUCTURE.md` — `sw.js` must stay at the root) |

Current status (Dec 16, 2026): **validation passes — 6,173 verses
across 7 files** (Bal 1,955 · Ayodhya 1,649 · Aranya 356 · Kishkindha 193 ·
Lanka 803 · Sundar 343 · Uttar 874), 0 errors, 14 warnings — all known
gaps, see below. (The Uttar "PART 1 ONLY" warning is gone from Dec 16 —
that stale note was removed in the README refresh, since the file has
been merged complete since Dec 12.)

## What the validator deliberately does NOT fail on (warnings)

These are real, tracked gaps — the run stays green so work can continue,
and the warnings name them every time:

- **Chapter audio not generated** — the app references a Sundar Kand audio
  file that does not exist yet; Listen advances as a timed simulation until
  audio is produced. Audio work is parked (Dec 12, 2026).
- **`unverified` notes inside Kand files** — e.g. Bal's 1,955 vs 1,951/1,947
  stated elsewhere and Ayodhya's 1,649 vs 1,647, Lanka's 803 vs ~800,
  Uttar's 874 vs 872 (counting-convention differences, unresolved), plus
  the slice-flagged orthographic risks in Ayodhya and Lanka. These stay
  as warnings until a printed Gita Press proofread resolves them.

If any of these is fixed, the warning disappears on the next run — nothing
else needs changing.

## What still needs a human

- **Sandeep's iPhone test** — Chant Along listening, karaoke highlighting,
  install/offline behaviour, layout at phone width. No automation can do this.
- **Verse-text proofread** — the validator checks structure, counts and
  emptiness, never whether the Devanagari text or a meaning is *correct*.
  Correctness needs a human (ideally against a printed Gita Press edition).
- **Approval to push** — pushing to `main` deploys live, so a push is a
  release. Sandeep approves changes that go live.
- **Cloudflare / GitHub account steps** — first-time logins, 2FA / device
  verification codes, and the Pages ↔ GitHub connection itself. Those are
  Sandeep's, by design.
- **Decisions** — rent/pet-style product calls don't exist here, but the
  equivalents do: which voice/audio route, whether a Kand is "done", and
  any design change. Automation never decides those.

## What is NOT automated yet

- **Audio generation** — recitation audio (F5-TTS / voice cloning in
  Kavita's voice) is parked; nothing generates, QC-checks, or uploads audio
  automatically.
- **Visual / UX testing** — no automated screenshot or device test; the
  iPhone check is manual.
- **Live-site smoke test after deploy** — no job yet that opens the live URL
  and confirms it renders. Next automation candidate: a Pages deploy hook /
  scheduled check that fetches the live URL and confirms `index.html` +
  `sundarkand.json` return 200.

## Rules for adding automation

- Same check locally and in CI — never a CI-only check (`validate.py` is
  the single implementation; `validate.sh` and the workflow both call it).
- No secrets in the repo, no external dependencies in validation.
- A new check must pass on the current files before it is added, or be a
  warning with a recorded reason — never a permanently-red CI.
- See `STANDARDS.md` for the full project rulebook (naming, structure,
  commit rules); this file is only about automation.
