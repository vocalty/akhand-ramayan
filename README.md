# Shri Ramcharitmanas — Akhand Ramayan PWA

Listen, read, and chant along with Shri Ramcharitmanas, verse by verse.
All 7 Kands, 6,173 verses, in one PWA.

- **Live site:** https://akhand-ramayan.pages.dev/
- **Legacy fallback site:** https://fragrant-term-c9fb.newssandeep.workers.dev/
  (kept live as a fallback; Pages is the primary link)
- **Source of truth:** GitHub `vocalty/akhand-ramayan`, branch `main`.
  Cloudflare Pages auto-deploys every push to `main` — a push *is* a deploy.
- **Status (Dec 23, 2026):** all 7 Kands complete
  (6,173 verses, verified — see [Kand data](#kand-data--6173-verses)).
  Chant Along works for all Kands, with fast-chant following for
  alternating readers and a shareable Live Share link (see below).
  Verse text has **not** yet had a
  printed Gita Press proofread pass — recommended before the
  Jan 2–3, 2027 Akhand Ramayan event.
- **Rulebook:** [STANDARDS.md](STANDARDS.md) is the single authority.
  If any other doc disagrees with it, STANDARDS wins. Layout and naming:
  [STRUCTURE.md](STRUCTURE.md). Deploy runbook: [docs/DEPLOY.md](docs/DEPLOY.md).
  Automation: [AUTOMATION.md](AUTOMATION.md).

## Product rules (Sandeep, Dec 9, 2026 — these do not change without him)

- **Fully PWA only.** Never a native iOS/Android app, no store download.
- **No login, no passwords, no accounts.** Listening is open to anyone
  with the link.
- **Optional personalisation** via an email/phone one-time code unlocks
  offline chapter downloads and bookmarks/resume. No password is ever
  created. (Current build: the code step runs on-device as a demo flow —
  there is no backend yet. Do not treat it as a real email service.)
- **Content first, mobile first.** White background, orange accent only,
  larger centred chaupai, verses own the screen. Header is just
  "Sri Ramcharitmanas". Bars hide on scroll down and return on scroll up
  (X.com mobile feel). Popups close when you tap outside them — no X needed.
- **No verse text is ever invented.** A gap stays a gap, recorded in
  `kands/README.md`, until real source text is found.

## Features

### Listen mode

- Plays through a Kand verse by verse, with a floating player, progress
  bar, speed control, and a "Now" marker. The screen follows the
  current verse; tap any verse to jump to it.
- **Audio status (Dec 2026): recitation audio is parked, not shipped.**
  The app plays a real audio file when one is present (per-verse clips
  via `AUDIO_CONFIG.verseBase`, or a chapter file — Sundar Kand has a
  chapter file referenced in the code), but no audio file is in this
  repo, so Listen currently advances as a timed simulation, verse by
  verse. See [Audio — parked](#audio--parked) below.
- Meanings per verse, switchable in the player and in More:
  Hindi, English, Roman transliteration, or Awadhi only.
- Text size, night (dark) mode, and playback speed are adjustable and
  remembered on the device, along with last verse, saved verses, and
  meaning language (stored in `localStorage`, key `rcm_state_v1`).
  Night mode also follows the device's dark preference on first launch.
- Per-Kand progress at the bottom of the screen, near the timestamp;
  Continue/Resume sits at the bottom, not in the header.
- **Saved verses:** save a verse for later; a Saved strip replaces the
  player while it is open. Saved verses survive reloads.

### Chant Along (the live focus since Dec 12, 2026)

Tap 🎙 Chant Along, then the mic, and chant. The app listens (Web Speech
API — recognition runs on Google's servers, no audio is recorded or
uploaded by the app) and highlights the words you chant in the main
verse list, karaoke-style, following you verse by verse.

**Matching — word sequences, never a %.**

- **2 unique words in order = tentative follow.** The screen moves to
  that verse, words light in lighter orange, status says "(live — maybe)".
  It never locks on 2 words alone.
- **3 words in order = strong follow.** A settled (final) result at
  3 words locks the position.
- **4 words in order = confirmed / locked.** As sure as it gets.
- **What counts:** content words only. Repeated divine/common words
  never count — Ram, Shri, Jai, Prabhu, Hanuman, Mata, and little words
  like tav / mam / tehi / kar / ki / se / nahin / so / jo. Chanting
  "Ram Ram Ram" can never match anything.
- **Fuzzy, not exact:** a word counts if it sounds close (Awadhi
  spelling variants tolerated — e.g. पिआरा/प्यारा, जेहि/जेही), and up to
  3 verse words may be skipped in the middle. Words out of order do not
  count.
- **How rare the words are** is shown instead of a %: a 2-word sequence
  is unique in 95.1% of cases in Sundar Kand (worst case: one sequence
  appears in 7 verses); 3-word sequences are unique in 99.6%;
  4-word sequences are unique in 99.98% (the only shared pair is
  "पूँछी कुसल कुसल पद", SK-168 / SK-171, resolved by closest-verse).
- **Heard bar:** a scrolling ticker of the last ~10 heard words
  ("Heard: …", new words in on the right, old ones sliding off the
  left). It hides on a confident match (3-word strong / 4-word locked)
  so only the highlighted verses show, and returns if the match drops
  back to tentative or on resync.
- **Never backwards:** the screen follows to the matched verse and
  never jumps backward past a confirmed verse, and never wraps from
  the last verse to the first. If a match drops, the screen stays on
  the last matched verse.
- **Cold start / catch-up:** if nothing matches in the forward window,
  the whole Kand is scanned for a 3+ word sequence, so chanting from
  any verse still finds it. Re-chanting a verse re-lights it from
  word 0; repeating the same verse stays on that verse (a weak 2-word
  guess can no longer pull the page off a locked verse). Consecutive
  duplicate heard words collapse to one for matching.
- **Mic reliability:** entering Chant Along stops any old recogniser
  and starts a fresh one every time (reusing an ended recogniser is
  rejected by Safari with `InvalidStateError` — the likely cause of
  the dead mic after mode switches). Stale results from dead sessions
  are ignored. An 8-second no-result watchdog says "Listening… no
  words heard yet — speak clearly into the mic, or check mic
  permission". After 3 rapid mic failures the app shows
  "Mic stopped — tap the mic to restart listening" instead of failing
  silently. A start failure shows "Mic didn't start — tap Chant Along
  again".
- **Tap any verse to resync** — listening follows from there.
- **Fast chanting (Dec 23):** for the Jan 2 event, where two readers
  alternate stanza by stanza and the pace is quick — the screen now
  snaps to the matched verse instantly instead of gliding (smooth
  scrolling queued behind each advance and lagged a verse or two),
  a 2-word interim match on the *immediately next* verse advances
  right away (chanting is sequential and 2-word sequences are ~95%
  unique, so this is safe; it stays tentative, so the 3rd/4th word
  can still correct it), and a final result no longer forces a
  whole-Kand scan when the local window already found a strong
  3+ match. Repeating a verse still stays on it, and a 2-word guess
  still cannot jump 2+ verses ahead.
- **Pace flow (Dec 24):** once two verses lock in a row, the app
  measures your chanting speed (words/sec, smoothed over the last
  few locks) and the highlight flows at that pace — words light
  progressively on a ~100 ms clock, in the existing lighter-orange
  tentative style, and the screen advances verse by verse on the
  clock, instead of waiting for the recogniser to report each word
  (which lags a beat and arrives in bursts). The recogniser stays
  the verifier: a matching result re-anchors the clock and updates
  the pace; a genuinely different verse snaps the screen to it and
  stops the flow until two fresh locks. Safety rails: the flow never
  runs more than one verse ahead of the last verified verse, it
  freezes after ~3 s with no recognition result, tapping any verse
  kills it, and repeated disagreement falls back to the purely
  reactive matching for the rest of the session. It keeps running
  through the recogniser's ~60 s restart gap.
- **Live Share (Dec 23):** while chanting, tap **📡 Share live** and
  send the link (`https://akhand-ramayan.pages.dev/?live=CODE`) to
  anyone — they open it on their phone and follow the host's verse
  live, no mic and no login, or project it from a laptop while the
  phone listens. The host's phone broadcasts its Kand + verse to a
  Cloudflare Durable Object on every verse change (plus a 5-second
  heartbeat); viewers follow over WebSocket with 1-second polling
  as fallback, across Kand changes too. The host's chanting never
  blocks on the network, and stopping the mic (or tapping Stop)
  ends the session for viewers. Needs a one-time Cloudflare setup
  — deploy the `live-sync-worker` Durable Object Worker and bind it
  to the Pages project as `LIVE_SESSIONS` (see
  [docs/DEPLOY.md](docs/DEPLOY.md)); until then the app says plainly
  that live sharing isn't set up yet instead of pretending to share.
- **iPhone Safari does listen** (tested by Sandeep, Dec 12, 2026).
  Test in Safari, **not** the Home Screen app — Apple does not allow
  speech recognition from an installed home-screen app; the app says
  so if you try. Home-screen shortcut "Chant Along" (long-press the
  installed icon) opens straight into chant mode (`?mode=chant`).
- **Known limits:** the recogniser hears Hindi (hi-IN); Awadhi words
  are matched fuzzily, unusual pronunciations may not register — chant
  slowly and clearly. One voice, quiet room — group chanting, music,
  and background noise degrade recognition. Chrome stops listening
  after ~60 s of continuous speech or a long pause and restarts
  itself silently; a verse or two may need re-chanting after a long gap.
  Karaoke word timing is recognition-based, not audio-synced, so a word
  lights a beat after you say it.

### Search / jump

Tap 🔍 (top right, next to night mode) for the jump sheet: type a doha
number (e.g. `10` → Doha 10) or a word in Devanagari or Roman
(e.g. `परसा` / `parasa` — searches verse text, Hindi meaning, English
meaning, and transliteration). With the sheet empty it lists the current
verse plus all dohas/shlokas; chips jump straight to a verse. Search is
scoped to the current Kand — typing a Kand name switches Kand. While
listening or playing, if you scroll away from the active verse a pill
appears — "↑ Back to \<verse\>" — tap it to re-centre. A number that
matches nothing says "No matching verses found."

### PWA / install / offline

- Installable: Android Chrome → "Install app"; iPhone Safari Share →
  "Add to Home Screen". The installed icon is the diya.
  `manifest.webmanifest` (name "श्री रामचरितमानस", orange theme
  `#ea580c`, standalone, portrait) and `sw.js` live at the site root —
  they must stay there (a nested service worker cannot control the
  whole site).
- The service worker precaches the app shell + `sundarkand.json`, so
  the next launch works offline (verses + Hindi/English meanings).
  Kand JSONs are stale-while-revalidate; audio (when present) is
  cache-first with HTTP 206 range support so seeking works offline.
- Offline chapter downloads are unlocked by the optional one-time-code
  personalisation above. Downloaded chapters are meant to work fully
  offline. (Download UI exists; chapter audio files themselves are not
  in the repo yet — see [Audio — parked](#audio--parked).)

## Kand data — 6,173 verses

| Kand | File | Verses | Doha positions | IDs |
|---|---|---|---|---|
| Bal Kand | `kands/bal-kand.json` | 1,955 | 361 | BK-001…BK-1955 |
| Ayodhya Kand | `kands/ayodhya-kand.json` | 1,649 | 326 | AK-001…AK-1649 |
| Aranya Kand | `kands/aranya-kand.json` | 356 | 46 | ARK-001…ARK-356 |
| Kishkindha Kand | `kands/kishkindha-kand.json` | 193 | 30 | KK-001…KK-193 |
| Sundar Kand | `sundarkand.json` (root; a byte-identical copy also sits in `kands/`) | 343 | 60 | SK-001…SK-343 |
| Lanka Kand | `kands/lanka-kand.json` | 803 | 121 | LK-001…LK-803 |
| Uttar Kand | `kands/uttar-kand.json` | 874 | 130 | UK-001…UK-874 |
| **Total** | | **6,173** | **1,074** | |

Per-verse schema (every Kand file follows `sundarkand.json` exactly):
`id, sequence, type, number, sub_number, text_devanagari, meaning_hindi,
meaning_source, transliteration_roman, meaning_english`
(+ `doha_label` on multi-verse doha positions). `number` = the numbered
doha group the verse belongs to; opening shlokas are `number: 0`.
Transliteration is programmatic IAST. Hindi meanings are faithful
simple-Hindi paraphrases checked against the source's bhavarth; English
meanings are faithful 1–2 sentence paraphrases.

**Sources & verification:** verse text is Tulsidas (16th c., public
domain), Gita Press-collated; primary source per Kand and cross-checks
are recorded in [kands/README.md](kands/README.md). Every file parses,
IDs are unique/sequential, no empty fields, no duplicate texts; spot
checks against second sources passed (10–14 per Kand).

**Caveats — read before treating the text as final:**

- Count differences vs other sites are counting-convention gaps, not
  missing text: Bal 1,955 vs 1,951 / 1,947 elsewhere; Ayodhya 1,649 vs
  1,647; Lanka 803 vs ~800; Uttar 874 vs 872. A full per-verse diff vs
  a second complete text has not been done for any Kand.
- **Proofread vs printed Gita Press is still recommended before
  production use / the Jan 2–3, 2027 event**, especially chandrabindu
  placement and the slice-flagged stretches (Ayodhya dohas 154–157,
  280, 288–291; Lanka chaupais 48.2–49.5, groups 83–90).
- Full per-Kand detail, sources, and caveats: [kands/README.md](kands/README.md).

## Audio — parked

Audio work was **parked Dec 12, 2026 in favour of Chant Along**.
Kavita is the intended production voice (her singing; consent confirmed
Dec 11, 2026 to clone her voice for the public recitation), pending a
one-doha test; a CC0 female voice (alt2) is backup. Style target:
slow / soulful / meditative, continuous line-to-line flow, no artificial
pauses; emotional devotional singing is mandatory — flat or raw spoken
TTS is a fail for chanting, however correct the words. A v4 melodic A/B
Colab test cell is saved ready to run (A melodic vs B previous; A also
with soothing background music) — awaiting Sandeep running it and
judging A vs B. **Never clone or host Chanting India or any copyrighted
voice/recording without written permission** — it is a style target only.
Production work (datasets, TTS/Colab, voice tests) lives outside this
repo in `~/workspace/ramayan-production/` and is copied in only when
verified.

## The Jan 2–3, 2027 event

Continuous 24-hour Akhand Ramayan reading, **Sat Jan 2, 2027 10:00 AM →
Sun Jan 3, 2027 ~10:00 AM**, bhog/lunch after. Kavita holds the only
filled reader slot (11 AM); 23 of 24 slots were unfilled at last record.
This app is the listening / chant-along companion for that reading.

## Testing

- **Test baseline (Sandeep, Dec 12, 2026):** Sunil Dutt Chaturvedi's
  24-hour Akhand Ramayan YouTube video
  (https://www.youtube.com/watch?v=XvsVYv7SZng) — Bal 0:00:00, Ayodhya
  7:32:58, Aranya 13:28:40, Kishkindha 14:44:01, Sundar 15:28:04,
  Lanka 16:44:10, Uttar 19:41:55. The fluent video is the baseline to
  tell app problems from pronunciation; then test with your own voice.
- **Video-clip test (4 clips, Whisper transcripts fed through the real
  matcher):** after the Dec 12 matching fixes, all 4 land correctly on
  first interim — BK-039, BK-1010, BK-1855, SK-149. (Before the fixes,
  2 were correct and 2 first jumped wrong, then recovered.)
- **Live iPhone test — still the decisive check.** Sandeep chanted
  "बिधि हरि हर कबि कोबिद" (Bal Kand BK-031) repeatedly on Dec 12
  evening and it did not reliably land/stay; the repeat/mic/catch-up
  fixes (commit `bb839b2`) were pushed after that report and a retest
  was asked for. Awaiting his results: timestamp + verse expected vs
  where the app landed.
- **Device test checklist:** [docs/CHANT-TEST.md](docs/CHANT-TEST.md).
  Lab verification (Dec 12, 2026, jsdom + local HTTP server): 36/36
  checks passed — 343 verses render, search, English meanings from
  JSON, sequence matching, global fallback, backward-jump block,
  state persistence, `?mode=chant`.

## Project layout

This folder is the **project root and the deploy root in one**. The live
site is served from this folder, so the PWA files that must live at the
site root stay at the folder root. Everything else is organised around
them — see [STRUCTURE.md](STRUCTURE.md).

```
.
├── index.html                 # the whole app (updated most often)
├── sundarkand.json            # 343 Sundar Kand verses (Kand 5)
├── kands/                     # the other Kand datasets + README.md
│   ├── bal-kand.json          # 1,955 verses
│   ├── ayodhya-kand.json      # 1,649 verses
│   ├── aranya-kand.json       #   356 verses
│   ├── kishkindha-kand.json   #   193 verses
│   ├── lanka-kand.json        #   803 verses
│   ├── uttar-kand.json        #   874 verses
│   └── sundarkand.json        # byte-identical copy of ../sundarkand.json
├── manifest.webmanifest       # PWA name, icons, theme
├── sw.js                      # service worker (offline + install)
├── icon-*.png / icon.svg      # diya icons (root — see STRUCTURE.md why)
├── wrangler.toml              # deploy settings (legacy Workers fallback)
├── .assetsignore              # what Wrangler must NOT upload
├── STANDARDS.md / STRUCTURE.md / AUTOMATION.md   # rulebook / layout / automation
├── docs/                      # DEPLOY.md, CHANT-TEST.md (never deployed)
├── scripts/                   # validate.sh / validate.py, deploy.sh / deploy.bat
├── assets/audio/              # future recordings (empty for now)
└── archive/                   # backups + old release zips (never uploaded)
```

Deployed by Pages from the repo root: `index.html`, `sundarkand.json`,
`kands/*.json`, `manifest.webmanifest`, `sw.js`, all root icons.
Never deployed: `archive/`, `docs/`, `scripts/`, `*.md`, `*.zip`, `*.bak-*`.

## Deploy — push to GitHub, Pages auto-deploys

Normal flow: edit → verify (checklist in `STANDARDS.md` §g, and
`bash scripts/validate.sh` must print `VALIDATION PASSED`) → commit
(one change per commit, clear message) → push to GitHub `main`
(**only after Sandeep approves** — pushing *is* deploying) →
Cloudflare Pages auto-deploys (usually 1–2 minutes) → verify the live
URL on iPhone Safari. Full steps: [docs/DEPLOY.md](docs/DEPLOY.md).

Legacy fallback only (if Pages is broken): `npx wrangler login` once
as newssandeep@gmail.com, then `./scripts/deploy.sh` (Mac) /
`scripts\deploy.bat` (Windows) / `npx wrangler deploy` — deploys to
the legacy Workers URL. It does not update the Pages site.

GitHub Actions runs the same validation on every push / PR to `main`
(`.github/workflows/validate.yml`, no dependencies, no secrets).

## Where the rest of the project lives

| Area | Location |
|---|---|
| Production work (datasets, TTS/Colab, voice tests, audio) | `~/workspace/ramayan-production/` (not in this repo) |
| Kand datasets in progress / build scripts | `~/workspace/ramayan-production/kands/` |
| Artifact mirror of the app file | `~/workspace/your_files/akhand-ramayan-user-app/akhand-ramayan-user-app.html` |
| Sandeep's uploads (source files, zips) | `~/workspace/user/files/` |

## Naming rules (short version)

Kebab-case, no spaces, dated versions `YYYY-MM-DD`. Kand data:
`<kand>-kand.json` (e.g. `bal-kand.json`). Kand IDs: `<XX>-<nnn>`
(e.g. `SK-009`, `BK-001`). Icons: `icon-<size>.png`. Backups:
`index.html.bak-YYYYMMDD-<label>`. Full rules in
[STRUCTURE.md](STRUCTURE.md).

## History — what changed in Dec 2026

- **Dec 12, 2026 — all 7 Kands complete.** Ayodhya (1,649) and Lanka
  (803) merged — every doha position in every Kand present.
  Commits `2562e1b`, `84b809b`.
- **Dec 12, 2026 — Chant Along for all Kands** (was Sundar only),
  Listen-mode highlighting, outside-click closes popups, no audio
  autoplay on Kand switch, Lanka garbled labels fixed, search scoped
  to current Kand. Commit `84b809b`.
- **Dec 12, 2026 — dark/light mode fixed.** The night-mode button had
  two identical click handlers, so each tap toggled dark→light→dark
  and nothing changed. Duplicate removed. Commit `f1902fc`.
- **Dec 12, 2026 — Chant Along stale-buffer + watchdog.** After a
  final lock the old verse's words stayed in the buffer, so chanting
  the next verse compared against the old verse and stayed stuck.
  Buffer now cleared on every confirmed lock; 8-second no-result
  watchdog, mic-error / restart-failure messages, Heard ticker
  (last ~10 words). Commit `3ce8d7a`.
- **Dec 12, 2026 — matching improvements.** Cold-start global scan,
  global ≥4 beats a local 2-word guess, looser `wordSim`, prefix
  matching for 2-letter words, phonetic normalisation
  (पिआरा/प्यारा, जेहि/जेही), 3 skipped verse words instead of 2,
  rarity tie-break, recovery from a wrong position. Commit `b22cf0d`.
- **Dec 12, 2026 — repeat / mic / catch-up fixes.** Repeating a verse
  stays/re-lights it, duplicate heard words collapse, a weak 2-word
  tentative never pulls the page off a locked verse, mic restarts
  fresh on every Chant Along entry, stale recogniser sessions ignored,
  catch-up after jumping back. Commit `bb839b2` (current head).
- **Dec 24, 2026 — live-audio fixes (lag, pace, stuck at "Doha 60").**
  A 94-second Sundarkand sample showed the page 1–2 verses behind
  the voice, the pace reading 3–5 wps for a ~1.4 wps chant, and the
  page pinned on the Kand's last verse. A lock now consumes the
  final-result buffer down to the next verse's head; the pace is
  measured from final results' words per second; a repeat of the
  previous verse is checked before the global scan; a fresh start
  searches the whole Kand and a strong match behind the page
  relocates it; ~8 s of heard-but-unmatched words shows a plain
  "can't match — check the Kand or tap to resync" message. Lab:
  jsdom harness 57/57 (see `docs/CHANT-TEST.md` §11–§15).
- **Dec 24, 2026 — can't-hear warnings (silent-loop fix).** Playing
  audio from the phone's own speaker left the Heard line empty while
  the chant line kept saying "Listening…": the recogniser's
  `no-speech` error was swallowed silently and `onend` restarted it
  into the same loop forever, and every restart overwrote the
  8-second no-result warning with "Listening…". Now a fast mic-level
  check (near-zero input for ~1.5 s) says within ~2 s that the app
  can't hear any speech — speaker playback is cancelled out of the
  phone's own mic — and no-speech errors are counted across
  restarts (3 in a row, or 20 s with zero results, escalates the
  same message); both warnings survive restarts and clear only on a
  result, a tap-to-resync, or stop; a last-verse start says to tap
  the verse being chanted. The "Back to \<verse\>" pill is unchanged
  on purpose. Lab: jsdom harness 57/57 (see `docs/CHANT-TEST.md`
  §12–§15).
- **Dec 24, 2026 — simplify: Chant Along first, 2-word follow.**
  The app now opens in Chant Along (Listen is secondary, `?mode=listen`
  to land there), the mic ready on load with one tap to start — never
  auto-started. Share live + Copy moved from the bottom chant bar to
  the top row, so the bar holds only mic, Heard line and verse, and
  the Listen seek row is hidden in Chant Along. The 2-word follow was
  made robust for garbled recogniser output: words straddling a verse
  boundary now bridge tentatively to the next verse, the heard buffer
  is no longer wiped when a run's last word matched fuzzily, and a
  mid-verse entry lights words from the first strong match instead of
  lighting nothing — the screenshot heard line now locks 12 words on
  SK-104, and the sample's first lock comes at 6 words instead of 11.
  Lab: jsdom harness 57/57 (see `docs/CHANT-TEST.md` §13–§15).
- **Dec 24, 2026 — stale cache + dead live session trap.** Sandeep
  was stuck on the Dec 23 build: his tab kept serving the old app
  because `sw.js` still precached the shell as `shell-v3`, and he
  was a viewer of the long-dead Dec 23 demo session (`?live=RAMAYN`)
  with no Leave reachable — the missing-session path cleared only
  the code, leaving him blocked from Chant Along. The shell cache
  is now `shell-v4`, with a standing rule to bump it on every
  `index.html` change; `liveStartViewer` now checks the session
  before joining (a dead link never becomes a viewer); a session
  that goes missing or ends while you watch auto-leaves; and
  leaving lands back in Chant Along. His phone still needs the tab
  closed and the plain link reopened — the in-app browser does not
  run service workers, so the cache bump alone cannot refresh a
  tab that is already open. Lab: jsdom harness 57/57 (see
  `docs/CHANT-TEST.md` §14–§15).
- **Dec 24, 2026 — never a cached shell (Sandeep's standing rule).**
  Every refresh of the same link must pick up the new version
  from the backend — never a cached copy. The §14 cache-bump rule
  was superseded: `index.html` is no longer precached, the
  service worker's navigate handler fetches it fresh with
  `cache: "no-store"` (shell cache `v5`), and a new `_headers`
  file serves `/`, `/index.html` and `/sw.js` with
  `Cache-Control: no-cache` — the layer that covers the in-app
  browser, which never runs the service worker. The cached copy
  survives only as an offline fallback (read only when the
  network fails or answers non-OK); Kand JSONs and audio stay
  cached for offline listening. One close of the currently open
  tab is still needed — after that, refreshes fetch fresh. Lab:
  jsdom harness 57/57 plus `scripts/sw-check.js` 8/8 (see
  `docs/CHANT-TEST.md` §15); `scripts/validate.py` now fails the
  run if `_headers` is missing or wrong.
- **Dec 16, 2026 — READMEs refreshed** to the Dec 12 state: all-Kand
  counts and features, stale Sundar-only wording removed, Uttar
  "PART 1 ONLY" note cleaned up (the file has been merged complete
  since Dec 12).
- **Dec 23, 2026 — fast chanting + Live Share.** Instant scroll in
  Chant Along, 2-word interim advance to the immediately next verse,
  leaner global scan (no whole-Kand scan on a final with a strong
  local match), single pending scroll re-check. New **📡 Share live**:
  host broadcasts Kand + verse to a Cloudflare Durable Object
  (`live-sync-worker/`), viewers follow at `?live=CODE` over
  WebSocket with polling fallback; `/api/live/*` bypasses the service
  worker cache; shell cache bumped to `shell-v3`. Verified in the lab
  (17/17: the 4 known Dec 12 clips still land, fast 2-word advances,
  repeat/distant-jump guards intact, viewer follows across Kands)
  and live against a local Durable Object (POST/GET/WebSocket/end).
  Needs the one-time Cloudflare setup before it works on the live
  site (see [docs/DEPLOY.md](docs/DEPLOY.md)).

## Open items (not yet done)

1. **One-time Cloudflare setup for Live Share** (Dec 23): deploy the
   `live-sync-worker` Durable Object Worker and bind it to the Pages
   project as `LIVE_SESSIONS` — see [docs/DEPLOY.md](docs/DEPLOY.md).
   Until then, chanting works on the host phone but sharing reports
   "not set up yet".

1. **Gita Press proofread pass** of all 7 Kands (see caveats above).
2. **Sandeep's live iPhone retest** of Chant Along after the Dec 23
   build (BK-031, fast alternating chanting, and a two-phone Live
   Share test: host phone listening, second phone following).
3. **Sundarkand audio:** v4 A/B Colab test still to be run and judged
   by Sandeep; no audio files in the repo yet.
4. **Real one-time-code email service** for personalisation (current
   build uses an on-device demo flow; no backend).
5. **Live-site smoke test after deploy** — no automated job yet that
   opens the live URL and confirms it renders (automation candidate
   in [AUTOMATION.md](AUTOMATION.md)).

No secrets, ever, in this repo — no passwords, tokens, API keys, OTPs,
verification codes, or account IDs in any committed file.
