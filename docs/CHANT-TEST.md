# Chant Along — device test checklist

Build: `index.html` + the Kand JSONs — all 7 Kands, 6,173 verses
(Bal 1,955 · Ayodhya 1,649 · Aranya 356 · Kishkindha 193 · Sundar 343 ·
Lanka 803 · Uttar 874), Chant Along for all Kands since Dec 12, 2026
(commit `84b809b`). Live site: https://akhand-ramayan.pages.dev/
(legacy fallback: https://fragrant-term-c9fb.newssandeep.workers.dev/).
HTTPS required — the microphone will not work on plain HTTP, and the
preview host cannot run it. No upload step: push to GitHub `main` and
Pages auto-deploys; open the live URL, close and reopen the tab to get
the new version (the service worker can hold the old one briefly).

Listen mode has no real recitation audio yet (audio work parked Dec 12,
2026) — it advances as a timed simulation unless a chapter/verse audio
file is present. This test is for **Chant Along only**.

## Before you start
- [ ] Opened the live URL (https://akhand-ramayan.pages.dev/) after the
      push deployed — close and reopen the tab to get the new version.
- [ ] Phone/laptop has internet (recognition is done by Google's servers, not on-device).
- [ ] Quiet room, one person chanting, phone ~30 cm from your mouth.

## First run — permission pop-ups (EXPECTED, first time only)
When you tap the mic the first time, iPhone shows a couple of approval
pop-ups (microphone, and speech recognition) — approve them all. That is
normal iOS behaviour, not a problem. The app asks once up front, before
listening starts, and never asks again per verse; stopping/starting the mic
afterwards does not re-prompt. If you deny one by mistake, allow it in the
site settings (padlock / site settings in the browser) and tap the mic again.

## 1. iPhone — Safari (expected: WORKS — tested Dec 12, 2026)
Sandeep tested iPhone Safari on Dec 12, 2026 and it **does listen**: heard
words appeared with the sequence rarity (e.g. Shloka 1, "2-word sequence ·
unique in Sundarkand · very likely" — a 2-word tentative follow moves the
screen, a 3rd word makes it strong, a 4th locks it).
1. Open the dev URL in Safari. Tap **🎙 Chant Along**, then the **mic**.
2. Approve the first-run permission pop-ups (above).
3. Chant Shloka 1 slowly: "शान्तं शाश्वतमप्रमेयमनघं निर्वाणशान्तिप्रदं …"
   Expected: status shows your heard words + match. As soon as **2
   distinctive words in a row** are heard (see "How matching works"
   below), the screen moves to the verse, marked "(live — maybe)";
   a 3rd word makes it strong, a 4th locks it in — you no longer
   need to reach any % for that.
4. **Live-movement test (new, Dec 12 — the fix for "screen only moves
   after I stop the mic"):** do NOT stop the mic. Keep chanting
   continuously from Shloka 1 into Shloka 2 ("नान्या स्पृहा रघुपते
   हृदयेऽस्मदीये, सत्यं वदामि च भवानखिलान्तरात्मा…") and on into
   Shloka 3, without tapping anything.
   Expected: the highlight, the "● Now" marker, the progress bar /
   "Sundar Kand • Shloka 2" label and the scroll move **while you are
   still speaking** — the status line shows "✓ Shloka 2 — following you
   (live)" and now also "4-word sequence" (or however many words in a
   row it matched). The words of the new verse light in the **lighter orange**
   (tentative) as you chant them, turning solid orange once the
   recogniser settles. You should never need to stop the mic (or tap
   it) to see movement. If you pause mid-verse and the match drops,
   the screen stays on the last matched verse — it does not jump back.
   **Try the fast test:** chant just "परसा पुनि" — two words —
   and the screen should already move to Doha 1, marked "(live —
   maybe)". Chant "परसा पुनि कीन्ह" and it turns strong; chant the
   full first line ("हनूमान तेहि परसा कर पुनि कीन्ह प्रनाम") and it
   locks, long before the whole doha is done.
5. **Screen-follow test:** chant ahead — e.g. chant Doha 1 (SK-009,
   "हनूमान तेहि परसा कर पुनि कीन्ह प्रनाम। राम काजु कीन्हें बिनु मोहि कहाँ बिश्राम॥").
   Expected: the highlight moves to Doha 1, the "● Now" marker moves with it,
   the progress bar / "Sundar Kand • Doha 1" label updates, and the verse
   list **scrolls so the matched verse is centred on screen**. Chant the
   next verse — it advances verse by verse, screen following each time.
6. **Karaoke word test (new, Dec 12):** in Chant Along, chant Shloka 1
   (SK-001) or Doha 1 (SK-009) **slowly, one word at a time**, and watch
   the words inside the verse itself. Expected: each word turns **orange
   and bold** as you chant it, in order; words you have not reached yet
   stay dimmer; words you already sang stay orange. While you are
   mid-word you may see the next word light in a **lighter orange** —
   that is the tentative (still-hearing) shade; it only turns solid
   orange once the recogniser settles. Words never light out of order
   and never go backwards. The current verse also looks **bigger and
   centred** while chanting, so it is readable at a glance. Chant the
   next verse — the new verse starts with no words lit. Tap any verse
   to resync — its words reset too.
7. Tap any verse — it resyncs ("Resynced to … — chant from here") and the
   screen jumps to it; listening follows from there.
8. Scroll the verse list manually while listening — auto-follow pauses for
   a few seconds, then resumes on the next matched verse (it will not fight
   your scrolling).
9. Tap the mic again to stop. Tap ✕ Exit to return to Listen.

## 2. iPhone — Chrome
Same steps as Safari. If listening fails on a given iPhone/browser, the app
now shows the **specific** error (mic blocked / offline / could not start)
instead of claiming the browser cannot listen — send a screenshot of that
message. Do not assume in advance that it cannot work.

## 3. Laptop — Chrome (expected: works best)
1. Open the dev URL in Chrome. Tap **🎙 Chant Along**, then the **mic** button.
2. Allow the microphone when Chrome asks (first time only).
3. Chant SK-009 slowly and clearly, from the top of the verse list (scroll to Doha 1):
   "हनूमान तेहि परसा कर पुनि कीन्ह प्रनाम। राम काजु कीन्हें बिनु मोहि कहाँ बिश्राम॥"
4. Expected: the status line shows your heard words, the sequence rarity ("2-word sequence · unique in Sundarkand · very likely") and "Doha 1 — following you",
   the highlight moves to Doha 1 and the screen centres on it. Chant the next verse (SK-010) — highlight advances, screen follows.
5. Tap any verse — it resyncs and listening follows from there.
6. Tap the mic again to stop. Tap ✕ Exit to return to Listen.

## 5. Search / jump (new, Dec 12, 2026 — merged build)
Tap the 🔍 button (top right, next to night mode) to open the jump sheet.
1. Type a Doha number, e.g. `10` — the list shows Doha 10 (and any verse
   whose number contains 10). Tap it — the sheet closes and the verse list
   jumps to Doha 10.
2. Type a word, e.g. `परसा` (Devanagari) or `parasa` (Roman) — the list
   shows matching verses (searches verse text, Hindi meaning, English
   meaning and transliteration). Tap one to jump to it.
3. With the sheet empty, it lists the current verse plus all dohas/shlokas;
   the chips at the top (Shloka 1, Doha 1, Doha 10 … Doha 60) jump straight
   to that verse.
4. While listening or playing, if you scroll away from the active verse, a
   pill appears — "↑ Back to <verse>" — tap it to re-centre on the verse.
5. Tap the 🔍 button again, the ✕, or anywhere outside the sheet to close it.
Expected: no dead ends — a number that matches nothing says "No matching
verses found." (Verified in the lab, Dec 12, 2026: search "10" finds Doha 10,
search "परसा" finds Doha 1, chip "Doha 10" jumps to it.)

## 6. PWA / install / offline (new, Dec 12, 2026 — merged build)
The upload is now a complete app, not a single file — upload the
whole set together (all 10 files at the root; the release zip is
kept at `archive/releases/ramayan-app-final-2026-12-12.zip`):
`index.html`, `sundarkand.json`, `manifest.webmanifest`, `sw.js`,
`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
`apple-touch-icon.png`, `favicon-32.png`.
1. Open the dev URL in Chrome/Android or Safari/iPhone — the app registers
   its service worker and precaches the shell + `sundarkand.json`, so the
   next launch works offline (verses + Hindi/English meanings included).
2. Install: Android Chrome menu → "Install app"; iPhone Safari Share →
   "Add to Home Screen". The installed icon is the diya. The More pane's
   Install button says "Already installed ✓" when opened from the home
   screen. Note: on iPhone, speech recognition does NOT work from the
   installed (home-screen) app — Apple only allows it in Safari itself.
   If the mic says "Voice listening is not available from the Home Screen
   app", open the same URL in Safari to chant along.
3. Home-screen shortcut "Chant Along" (long-press the installed icon, if
   offered) opens straight into Chant mode (`?mode=chant`).
4. English meanings: the Meaning selector now has a real English option —
   pick "Meaning: English" and each verse shows its English meaning
   (loaded from `sundarkand.json`; if that file is missing, it falls back
   to showing the Hindi meaning with a note, and nothing else breaks).
5. State is remembered on the device: night mode, text size, speed,
   meaning language, last verse and saved verses survive a reload.
6. Other Kands: all 7 Kands ship in this build (Dec 12, 2026) — tapping
   Bal / Ayodhya / Aranya / Kishkindha / Lanka / Uttar in the Kand list
   loads that Kand's verses and Chant Along follows in it, same as
   Sundar Kand. (Before Dec 12 only Sundar Kand shipped; the other
   Kands showed "<Kand> data is not added yet — Sundar Kand is ready.")

## 7. Android phone — Chrome (expected: works, like laptop Chrome)
1. Same as laptop Chrome. Allow mic (first time only). Chant SK-009 — highlight and screen should follow.

## 8. Fast chanting — two readers alternating (new, Dec 23, 2026)
For the Jan 2 event: two readers alternate stanza by stanza, quickly.
1. On the phone, open Bal Kand, tap 🎙 Chant Along, tap the mic.
2. Chant verse by verse at event pace — do not pause between verses.
   Expected: the highlight and the screen snap to each new verse
   **immediately** (no smooth glide lagging a verse behind). Two
   words of the next verse are enough for the screen to move.
3. Repeat a verse: chant the same verse twice. Expected: the screen
   stays on it and re-lights its words — it must not jump away.
4. If the screen ever lands on the wrong verse, keep chanting the
   right one — the 3rd/4th word corrects a tentative move.
5. Lab check (Dec 24, jsdom harness, 26/26 — see §10): the 4 known
   Dec 12 clips still land (BK-039, BK-1010, BK-1855, SK-149); fast
   2-word advances move to the next verse; repeats stay; a 2-word
   guess cannot jump 2+ verses ahead; a 3-word match still moves
   2 ahead.

## 9. Live Share — host phone + follower phone / projector (new, Dec 23, 2026)
Needs the one-time Cloudflare setup first (see docs/DEPLOY.md) —
until then Share live says "isn't set up yet".
1. **Host:** iPhone Safari, open the live site, tap 🎙 Chant Along,
   tap the mic, chant a few verses, tap **📡 Share live**. Copy the
   link (`https://akhand-ramayan.pages.dev/?live=CODE`). The row
   should read "🔴 Live · waiting for viewers", then "🔴 Live · 1
   watching" once the follower opens it.
2. **Follower:** open the link on a second phone. Expected: it shows
   "🔴 Following live · <Kand> · <verse>" and its screen moves with
   the host, verse by verse, with no mic. Tap Leave to exit.
3. **Projector:** open the same link on a laptop, full screen, no
   mic — the hall sees the verse the readers are on.
4. **Across Kands:** host switches Kand (Kands tab) and keeps
   chanting — the follower should switch Kand too and follow there.
5. **Stop:** host taps the mic off (or Stop) — the follower should
   see "Live session ended". Host chanting on its own phone is never
   affected if the network drops; it just stops broadcasting.
6. Lab check (Dec 23): same jsdom harness — viewer follows to a
   verse, follows the host across Kands, shows the end message;
   local Durable Object test (POST/GET/WebSocket/end) passes.

## 10. Pace flow — the highlight keeps up with your chanting speed (new, Dec 24, 2026)
For the Jan 2 event: once the app has locked onto your voice twice in a
row, it measures how fast you chant and the highlight flows at that
speed — the words light up as you sing them, instead of waiting for
the recogniser to report each word (which lags a beat and arrives in
bursts). The pace is measured from the words in each *final* result
(each final is one settled utterance, so finals' words per second is
your delivery rate — the first version divided a whole verse's word
count by the gap between locks and read 3–5 wps for a ~1.4 wps chant).
The recogniser keeps checking in the background and corrects
the flow whenever it disagrees.
1. On the phone, open any Kand, tap 🎙 Chant Along, tap the mic.
2. Chant two verses at your normal event pace. Expected: after the
   second verse locks, the words in the current verse start lighting
   (lighter orange, like a tentative match) **on their own, between
   recogniser results** — a steady flow, not bursts.
3. Keep chanting at the same pace. Expected: the screen advances to
   the next verse on the clock, at your pace, and keeps flowing.
   The highlight should stay roughly with your voice, not run ahead
   of it or lag a verse behind.
4. Pause for ~4 seconds, then resume. Expected: the flow freezes
   while you are silent (no words light, no advance) and resumes
   from the right place when you chant again.
5. Jump back: chant an earlier verse. Expected: the screen snaps to
   it and the flow restarts there after two fresh locks.
6. Tap any verse to anchor (changed Dec 31, 2026 — was tap-to-resync).
   Expected: the flow clock stops, the screen jumps to the verse you
   tapped at once, and chanting from there follows it — 1 word
   follows tentatively, 2 words lock it — and that anchor lock
   re-engages the flow with your pace carried over, instead of
   needing 2 fresh locks. (If no pace has been measured yet, the
   normal 2-lock rule still applies.) The no-match hint now says so
   plainly: "tap the verse that's about to be spoken and I will
   follow from there."
7. Lab check (Dec 24, jsdom harness, **57/57** — the Dec 23 suite
   plus 9 pace-flow tests, 6 live-audio tests (§11), 8 can't-hear
   tests (§12), 7 simplify tests (§13), 5 viewer-trap tests (§14)
   and 5 cache-freshness tests (§15)): no flow
   before 2 locks; words light progressively on the clock with no
   new results; the verse advances on the clock at the measured pace;
   the flow freezes after ~3 s of recognition silence and unfreezes
   on the next result; a verifying result re-anchors the clock and
   corrects drift; a wrong-verse verification snaps back and stops
   the flow; the flow never gets more than 1 verse ahead of the last
   verified verse; tap-to-resync kills the flow; the flow survives a
   simulated recogniser restart (the ~60 s onend restart gap is
   exactly when it matters most).
   Run it yourself: `cd scripts && npm install jsdom && node
   chant-harness.js` (jsdom is a dev-only test dependency; the app
   itself has no dependencies).

## 11. Live-audio fixes — the Dec 24 sample test (new, Dec 24, 2026)
Sandeep played a 94-second Sundarkand recording (SK-098 → SK-105)
and found: the page sat 1–2 verses behind the voice, the flow raced
at 3–5 words/sec for a ~1.4 wps chant, and the recenter pill kept
saying "Back to Doha 60". Lab diagnosis (local Whisper transcript of
the recording, fed through the real matcher): the final-result buffer
spanned two verses, so the old verse's tail kept out-scoring the new
verse's first words; the pace divided a whole verse's word count by
the gap between locks; and the page was sitting on Sundar's last
verse (idx 342, "Doha 60") — the global scan's floor was the anchor
(342), so it could not even see SK-098, and the forward-only rule
would have thrown a behind-position match away anyway. Fixes:
1. A lock now consumes the buffer down to the words after the matched
   run, so a verse change is recognised as soon as its words arrive.
2. The pace comes from final results' words per second (see §10).
3. Re-chanting the previous verse is checked *before* the global
   scan, so a repeat steps back exactly one verse and never jumps
   forward on a fuzzy match elsewhere.
4. On a fresh start nothing is locked yet, so the global scan searches
   the whole Kand (the anchor only fences it once a verse is
   confirmed) and a strong (4+) match behind the current position
   relocates the page instead of being discarded.
5. If the app has heard words for ~8 seconds with no lock, the chant
   line says so plainly — "Heard you, but I can't match a verse —
   check you're on the right Kand, or tap the verse you're on to
   resync" — instead of sitting silently on the wrong verse.
Device checklist (phone, Safari):
1. Scroll to the last verse of a Kand, tap 🎙 Chant Along, tap the
   mic, and chant an early verse of that Kand. Expected: the page
   leaves the last verse within a few seconds and follows your chant.
2. Chant at your normal event pace. Expected: the screen stays within
   about one verse of your voice, and the highlight flows at your
   pace instead of racing ahead.
3. Chant a verse, then re-chant the verse before it. Expected: the
   screen steps back exactly one verse — no jump forward.
4. With the wrong Kand open, chant for ~10 seconds. Expected: the
   plain "can't match" message appears (no silent wrong verse); tap
   the verse you're on and it follows again.
Lab check (Dec 24, jsdom harness, **57/57**): the 94-second sample
keeps the page within 1 verse of the chant and catches up within 8 s
of each verse change; the measured pace is ~1.4 wps (within 30% of
the true rate); starting on Sundar idx 342 ("Doha 60") relocates to
the chant within the first 3 finals; starting on Bal Kand's Doha 60
also leaves it; the no-match hint shows after ~8 s and clears on a
lock. Fixture: `scripts/chant-sample-dec24.json`.

## 12. Can't-hear warnings — the silent loop (new, Dec 24, 2026)
Sandeep played the same Sundarkand recording loud and clear from
the phone's own speaker and the app never moved: the "Heard:" line
stayed empty — zero recogniser results, not garbled words — while
the chant line kept saying "Listening…". Lab diagnosis from the
code: when the recogniser hears no speech it fires `no-speech`,
which the error handler swallowed silently, then `onend` restarted
the recogniser, which fired `no-speech` again — a silent loop
forever. Most likely trigger: audio from the same phone's speaker
is stripped out of its own mic by iOS echo cancellation, so the
recogniser hears near-silence. (The Dec 12 proof that "iPhone
Safari listens" was his own live voice into the mic, not speaker
playback.) Two more defects in the same loop: the 8 s no-result
watchdog *was* re-armed on every restart, but every restart also
re-ran "Listening… chant from …", overwriting the watchdog's
message — so the user almost always saw "Listening…" even after
minutes of hearing nothing. And the start hint said "chant from
Doha 60" when parked on the Kand's last verse — a dead end.
Fixes, in three layers:
1. **Fast mic-level check (1–2 s).** On a fresh mic start the app
   measures the live mic level (AudioContext + Analyser, RMS every
   200 ms). If it stays near-zero for ~1.5 s, the chant line says
   plainly, at once: "I can't hear any speech — audio playing from
   this phone's own speaker is cancelled out of its mic. Chant into
   the mic yourself, or play the audio from another phone or speaker
   while this phone only listens." The check stops its tracks as
   soon as it reaches a verdict (healthy level, can't-hear, or
   first result), so no second capture is held while the recogniser
   listens; it never runs on the ~60 s restarts.
2. **No-speech counting (second layer).** Consecutive `no-speech`
   errors are counted across restarts (reset on any result). Three
   in a row, or 20 s of listening with zero results, shows the same
   plain message — for the case where there *is* audio but the
   recogniser can't make speech of it.
3. **Sticky warnings.** The can't-hear message and the 8 s
   "no words heard yet" message are never overwritten by a
   recogniser restart's "Listening…" line. Either clears only on an
   actual result, a tap-to-resync, or stop.
4. **Last-verse hint.** Entering Chant Along parked on the Kand's
   last verse now says "tap the verse you're chanting to start
   there" instead of "chant from <last verse>".
The "↑ Back to <verse>" recenter pill is unchanged on purpose: it
correctly shows where the app is parked, and disappears once the
app follows — the fix is the hearing, not the pill.
Device checklist (phone, Safari):
1. Open Sundarkand, scroll to the last verse ("Doha 60"), tap
   🎙 Chant Along, tap the mic. Expected: the start line says "tap
   the verse you're chanting to start there", not "chant from
   Doha 60".
2. With the mic on, play the Sundarkand recording from this phone's
   own speaker. Expected: within ~2 seconds the chant line says
   "I can't hear any speech" and explains why — not "Listening…".
3. Now chant into the mic yourself (or play the recording from a
   second phone/speaker while this phone only listens). Expected:
   the warning clears on the first recognised words and the screen
   follows your chant.
4. With the mic on and the room silent, wait ~10 seconds.
   Expected: the "no words heard yet" message appears and stays up
   through recogniser restarts (it must not flicker back to
   "Listening…").
Lab check (Dec 24, jsdom harness, **57/57**): three consecutive
`no-speech` errors show the can't-hear message; the message survives
a recogniser restart; the last-verse start shows the tap-to-start
hint; a real result after the warning clears it and matching
proceeds; a 20 s dry stretch escalates without 3 errors; flat
injected mic levels show can't-hear within 2 s of starting, healthy
levels show no warning and stop the check; the 8 s no-result warning
survives a restart. The mic-level tests inject RMS values through
`__chantTest.chantMicLevelTest` (jsdom has no AudioContext); the
level threshold is ~5 RMS (byte time-domain units) held for 1.5 s.

## 13. Simplify — Chant Along first, 2-word follow (new, Dec 24, 2026)
Sandeep's Dec 24 evening retest: the recogniser now returns words,
but garbled fragments ("भी देख रही रखा है भाई चेहरा भैया सुख है")
that matched no verse, so the page could not move — "it picks up a
word or two, then misses, then picks up again" — and the bottom
chant bar was visibly broken at phone width (Share live / Copy /
status / Stop overlapping each other, the mic overlapping the verse
chip). He asked for one priority: listening and identifying the
chant within 2 words, with Chant Along as the default view.
What changed:
1. **Chant Along is the default.** The app opens in Chant Along;
   Listen is secondary (tap it to switch back, or open with
   `?mode=listen`). The mic is ready on load — one tap starts it.
   iOS needs a tap, so recognition is never auto-started. The
   default is not remembered: every load opens in Chant Along.
2. **Share live + Copy moved to the top row.** They sit in the
   control bar (next to search/theme) and scroll horizontally
   instead of overlapping. The bottom chant bar has no live
   controls at all now — only mic, Heard line, verse. The live
   link is never displayed; Copy copies it straight from the code.
3. **The chant bar is quieter.** The Listen seek row is hidden in
   Chant Along, and the verse chip truncates with an ellipsis
   instead of overflowing into the mic. The can't-hear warning is
   unchanged (§12) and never covers the Heard line or the verse.
4. **2-word follow made robust (three matcher fixes).**
   - *Cross-verse bridge:* words straddling a verse boundary (tail
     of one verse, head of the next) now tentatively follow to the
     next verse — before, neither verse alone had 2 matching words
     and nothing moved. Tentative only: a bridge alone never locks.
   - *Fuzzy consume-tail:* after a final, the buffer used to be
     wiped whenever the run's last word was matched fuzzily
     ("सुख" heard, "सुत" in the verse) — 15 of 27 finals on the
     Dec 24 sample — so every result re-found the verse from
     scratch. The tail cut now matches fuzzily, like the matcher.
   - *Mid-verse entry lighting:* the word-lighter only looked 3
     words ahead from the verse start, so a mid-verse entry never
     lit anything and never counted as locked — the screenshot line
     matched SK-104 but lit 0 words. It now seeks once per result
     for a strong match (≥0.82: exact, phon-equal or prefix) among
     the freshest heard words and lights from there. The lit prefix
     means "the app places you here", not "it heard every word".
   A tentative position now holds across garbled no-match results
   instead of being dropped. Guardrails unchanged: distant 2-word
   jumps stay blocked, Ram/Shri/Jai/Prabhu-only input still never
   matches, repeat step-back / relocation / pace-from-finals /
   can't-hear layers all still pass.
Lab check (Dec 24, jsdom harness, **57/57** — 47 before plus 5 new
V-tests (§14)): app opens in Chant Along with the mic ready but not
auto-started; Share/Copy are in the top row and absent from the
chant bar; the screenshot heard line now lights 12 words
tentatively on the interim and locks 12 solid on the final, buffer
kept; a sparse boundary pair ("बिपिन सुख") bridges tentatively to
the next verse and a 2-word final alone does not lock it; a
tentative advance holds across garbled no-match results and locks
when real words arrive; the chant bar has no time row in Chant
Along and the verse chip truncates; live top controls show while
hosting and Leave shows while viewing. Sample replay before/after
(94 s Sundarkand sample, SK-098 to SK-105): first lock 11 words →
6 words; segments ending locked 21/25 → 25/25; segments ending lit
21/25 → 25/25; max lag still 1 verse; segments ending behind still
4/25; finals wiping the buffer 15/27 → 13/27.
Phone checklist (iPhone, Safari):
1. Open the link fresh (no `?mode=`). Expected: the app opens in
   Chant Along (Chant Along tab active), the chant line says "Tap
   mic to chant", the mic is NOT already listening.
2. Look at the top row. Expected: "Share live" is up there next to
   search/theme. The bottom chant bar shows only mic, Heard line
   and verse — no Share/Copy/Stop row, nothing overlapping.
3. Tap the mic and chant (or play the sample audio from a second
   phone/speaker). Expected: the page follows within 2 words — the
   verse lights as you chant and locks, and it does not lose its
   place when the recogniser returns a garbled fragment.
4. Tap Share live, then Copy. Expected: both are in the top row,
   the link copies, and the chant bar stays clean while hosting.
5. Play audio from this phone's own speaker. Expected: the
   can't-hear warning still appears within ~2 s and does not cover
   the Heard line or the verse (§12).

## §14 Stale cache + dead live session trap (Dec 24, night)

Sandeep was stuck on the Dec 23 build at 10:20 PM even though the
simplify build was live: his tab showed Listen first and Chant
Along second, and a toast said "You're following a live session —
tap Leave first to chant along." Two separate causes:
- *Stale service-worker cache.* `sw.js` still said
  `SHELL_CACHE = "ramcharitmanas-shell-v3"` from Dec 23, although
  `index.html` had changed four times since. The shell is precached
  under that name and the old cache is only deleted when a new
  service-worker version installs — so a returning tab kept serving
  the Dec 23 app. Fix: the cache is now `shell-v4`, and the rule is
  recorded in `docs/DEPLOY.md`: **bump `SHELL_CACHE` on every
  `index.html` change.** (The navigate handler is network-first
  with a cache fallback, so a fresh navigation normally gets the
  new file — the stale shell bites when the tab is restored from a
  suspended state or the network fetch fails. And the in-app
  browser Sandeep uses does not run service workers at all, so for
  him the decisive step is closing the tab, not the cache bump.)
- *Viewer trap (catch-22).* He had opened the Dec 23 demo link
  `?live=RAMAYN`, whose session was long gone. `liveViewerMissing`
  cleared only the session code and left `liveViewer` true, so
  switching to Chant Along was blocked by the toast — and in the
  old build the only Leave button lived in the chant bar, which
  could not be reached because chant mode was blocked. Fix:
  `liveStartViewer` now checks the session *before* joining —
  a missing/ended session never becomes a viewer at all (a failed
  or hanging check still joins, so a network failure never strands
  anyone); a session that goes missing or ends while you watch
  auto-leaves instead of parking you as a viewer of nothing; and
  leaving (or auto-leaving) lands you back in Chant Along, the
  app's default. Leave is in the top row and shows in Listen mode
  too, whenever you are a viewer. Host-side Live Share behaviour
  is unchanged, and a live `?live=` session still joins as a
  viewer and follows the host.
Lab check (Dec 24, jsdom harness, **57/57** — 47 before plus 5 new
V-tests): a missing session auto-leaves and does not block chant;
an ended session auto-leaves and does not block chant; a fresh
load with a stale `?live=RAMAYN` ends in Chant Along, never a
viewer; Leave is visible in Listen mode while viewing, and leaving
returns to Chant Along; a live `?live=` session still joins as a
viewer and follows the host's verse. (The SW cache bump itself
cannot be tested in jsdom — verify the version string by grep:
`sw.js` must say `shell-v4`.)
Phone checklist (iPhone, in-app browser — the important one):
1. **Close the tab completely** — not just reload it — and open
   the plain link `https://akhand-ramayan.pages.dev/` (no
   `?live=`). Expected: the app opens in Chant Along (Chant
   Along tab active), with "Share live" in the top row. If it
   still shows Listen first, the tab is still serving the old
   cached page — close it again and reopen.
2. Open the old demo link `?live=RAMAYN` in a fresh tab.
   Expected: it says the link is stale and lands in Chant Along
   — no "following a live session" toast, no trap.
3. While viewing a live session, tap Leave in the top row.
   Expected: you land back in Chant Along, ready to tap the mic.

## §15 Never a cached shell — refresh always fetches fresh (Dec 24, night)

Sandeep's standing rule: **every refresh of the same link on his
phone must pick up the new version from the backend — never a
cached version.** The §14 fix (bump the shell cache on every
change) was not enough for that: it still served the shell from
the precache whenever the network fetch failed or the tab was
restored, and it did nothing at all in the in-app browser, which
does not run service workers. So the shell is now never cached
as a servable copy at all — three layers, each independent:
- *Service worker (`sw.js`, shell cache `v5`).* The navigate
  handler fetches `index.html` fresh with `cache: "no-store"`,
  so the HTTP cache is bypassed entirely — no stale copy can be
  served even if an old response was stored under permissive
  headers, or the file is served from a host that ignores
  `_headers` (the legacy Workers fallback). `index.html` is no
  longer precached at install (only the manifest, icons and
  `sundarkand.json` are). The fresh response is still written
  into the shell cache, so the cached copy stays current — but it
  is read ONLY when the network fails or answers non-OK, i.e.
  genuine offline. The v4 rule ("bump `SHELL_CACHE` on every
  `index.html` change") is superseded: the version only needs
  bumping when the precached asset set changes; a changed `sw.js`
  still installs a new worker on its own.
- *HTTP headers (new file `_headers` at the repo root — Pages
  reads it on deploy).* `Cache-Control: no-cache` for `/`,
  `/index.html` and `/sw.js`: the browser may store the response
  but MUST revalidate it with the server before every reuse, so
  a refresh after a deploy always gets the new file (200 if it
  changed, 304 if it did not). `no-store` was deliberately not
  used: it buys nothing over `no-cache` for freshness and would
  force a full re-download even when nothing changed. This is
  the layer that covers Sandeep's in-app browser, which never
  runs the service worker — WebKit honours standard HTTP cache
  directives, so its refreshes revalidate too.
- *Edge (nothing to do).* Cloudflare Pages does not cache HTML
  at the edge by default, so no dashboard Cache Rule is needed
  — and none should be added with a long TTL for HTML, or it
  would reintroduce exactly the staleness this section removes.
What stays cached, and why: Kand JSONs and audio. The service
worker keeps them (stale-while-revalidate for JSONs, cache-first
with range support for audio) for offline listening — they are
data, not the app, they change rarely, and offline listening is
a product requirement. `/api/*` (Live Share) was never cached
and still isn't. The app's visible behaviour, Chant Along
matching, Live Share and the can't-hear layers are unchanged.
One honest caveat: a page already loaded in a tab lives in that
tab's memory — no server or cache rule can replace it while the
tab stays open. So the tab Sandeep has open right now still
needs **one** close + fresh open of the plain link; after that,
every refresh fetches fresh.
Lab check (Dec 24, jsdom harness, **57/57** — 52 before plus 5 new
C-tests (§15), and `scripts/sw-check.js`, a node-level check that
actually executes the real `sw.js` with stubbed Cache Storage and
fetch — **8/8**): the `_headers` rules are exactly `no-cache` for
`/`, `/index.html`, `/sw.js` and for nothing else; `sw.js` says
`shell-v5` and precaches no shell; the navigate branch fetches
with `cache: "no-store"` before any cache read; the fresh copy is
still stored for the offline fallback; a failed or 500 network
answer serves the cached fallback; with no cache and no network
it answers 504 (never a stale guess); activate deletes the old
v4 cache. (The SW itself cannot run in jsdom — `sw-check.js` is
the behavioural proof; `scripts/validate.py` now also fails the
run if `_headers` is missing or wrong.)
Phone checklist (iPhone, in-app browser — the important one):
1. **Close the tab completely once** — not just reload it — and
   open the plain link `https://akhand-ramayan.pages.dev/` (no
   `?live=`). Expected: the app opens in Chant Along, with
   "Share live" in the top row. This one close is the last time
   a stale tab has to be killed by hand.
2. After a later push lands, just refresh the same link (pull
   down, or the refresh button). Expected: the new version
   arrives — Chant Along still first, and any visible change
   from the push shows up. No tab close, no cache clearing.
3. Turn on airplane mode and reopen the app. Expected: the last
   version you loaded still opens and chants work offline
   (the cached fallback is only for genuine offline).

## 16. Top-row order, flow speed, tap-to-anchor (new, Dec 31, 2026)

Sandeep's Dec 31 ask, for the Jan 2 Path: the top row should lead
with what happens first at the event, the flow needs a speed dial
once it is locked, and a lost lock must be recoverable by tapping
the verse that is about to be spoken.

1. **Top row order.** Chant Along first, then Share live (when the
   mic is on), then "Start here: search, then chant", then Listen,
   then the meaning dropdown, then Offline. Same buttons, same
   handlers — only the order changed.
2. **Flow speed.** Once the pace flow is running (after lock), a
   compact "Flow speed − 1.0× +" control appears in the chant bar
   under the Heard line. Steps of 0.1×, from 0.5× to 2.0×. It only
   speeds up or slows down the *display* clock: the measured pace
   never changes, and every recogniser result still verifies and
   can pull the clock back — a fast clock cannot get lost, it just
   waits to be re-anchored. Changing the speed never jumps the
   highlight (the clock re-anchors to the same word). The speed
   resets to 1.0× when the mic stops and when the Kand changes.
   The row reserves its space while hidden, so it appears without
   shifting the chant bar.
3. **Tap-to-anchor.** Tapping a verse now anchors chanting there
   (the search-anchored path: 1 word follows tentatively, 2 words
   lock), the screen jumps to it at once, and the anchor lock
   re-engages the flow with the carried pace — no 2 fresh locks
   needed. If no pace has been measured yet, the normal 2-lock
   rule still applies. The 8-second no-match hint and the
   "staying on" / "hiccup" lines now say: tap the verse that's
   about to be spoken and the app will follow from there.
Device checklist (laptop Chrome, then phone Safari):
1. Open the link fresh. Expected: the top row reads Chant Along,
   Search, Listen, meaning, Offline (Share live appears once the
   mic is on, between Chant Along and Search).
2. Chant two verses until the flow runs. Expected: "Flow speed −
   1.0× +" appears under the Heard line. Tap + twice — the words
   light faster; tap − until 0.5× — they light slower. The verse
   never jumps when you tap + or −.
3. Stop chanting mid-verse so the lock is lost, then tap the verse
   that is about to be spoken. Expected: the screen jumps there at
   once; chant its first words and it follows, then locks and the
   flow resumes — without chanting two verses first.
Lab check (Dec 31, jsdom harness, **113/113** — the Dec 28 suite
plus G0 (row order), G1 (speed row hidden until the flow runs),
G2 (2.0× doubles the clock rate without jumping the highlight),
G3 (verification still wins at 2.0× and the 3-verse cap holds),
G4 (speed resets on mic stop and Kand switch), T1 (tap with no
pace still needs 2 locks), T2 (1 word follows, 2 lock and
re-engage after a tap), T3 (no-match hint names the
tap-the-upcoming-verse action); F8 rewritten for tap-to-anchor.

## If it fails — send me this
- Which device + browser (e.g. "iPhone Safari", "laptop Chrome").
- Screenshot of the status line under the player (it shows Heard / Match / sequence rarity).
- What you chanted, and whether the highlight moved, stayed, or jumped to the wrong verse — and whether the screen scrolled to the matched verse.
- If the mic button did nothing: screenshot any permission prompt / error text.

## How matching works now (Dec 12 — sequence-only, 2-word start, Sandeep's point)

**No % any more.** The app does not wait for a % of the verse. It
matches the exact words you chant, in order, inside the doha/shloka —
the point is to bring you to that location so you can start chanting.

- **2 distinctive words in a row = tentative follow.** The screen
  moves to that verse, words light lighter-orange, status says
  "(live — maybe)". It never locks on 2 words alone — the 3rd word
  either confirms it or corrects it to the right verse.
- **3 words in a row = strong follow.** A settled (final) result at
  3 words locks the position.
- **4 words in a row = confirmed.** As sure as it gets.
- **What counts:** "content" words only. Repeated names and small
  words do NOT count: Ram, Shri, Jai, Prabhu, Hanuman, Mata, and
  little words like tav / mam / tehi / kar / ki / se / nahin / so / jo.
  So chanting "Ram Ram Ram" can never match anything — it has zero
  content words. Chanting just "परसा पुनि" (Doha 1) already moves
  the screen to Doha 1, tentatively.
- **Probability, not %:** instead of "% of the verse", the status
  line now shows how rare your words are — e.g. "2-word sequence ·
  unique in Sundarkand · very likely" or "in 7 of 343 verses ·
  uncertain — keep chanting". It counts how many of the 343 verses
  contain those exact words in order. The count is honest and
  conservative: your position in the book narrows it further in
  practice. How rare the words are, checked across all 343 verses:
  2-word sequences are unique in 95.1% of cases (worst case one
  sequence appears in 7 verses); 3-word sequences are unique in
  99.6% (worst case 3 verses); 4-word sequences are unique in
  99.98% — the only shared one is "पूँछी कुसल कुसल पद" (SK-168
  and SK-171), which the closest-verse rule resolves.
- **Fuzzy, not exact:** a word counts if it sounds close (Awadhi
  spelling variants are tolerated), and one misheard/missed word in
  the middle is allowed. Words out of order do NOT count.
- **Still never backwards:** matches only move forward, never wrap
  from the last verse to the first; a tentative 2-word guess can be
  corrected forward (or back to the last confirmed verse) when the
  3rd/4th word arrives; if a match drops, the screen stays on the
  last matched verse. **Start anywhere (new, Dec 12, 2026):** if
  nothing matches in the 8-verse forward window, all 343 verses are
  scanned for a **3+ word sequence** (99.6% unique) — so chanting
  from any verse in the Kand still finds it, still sequence-only,
  never before the last confirmed verse. The status line now says how it matched,
  e.g. "Doha 1 · 2-word sequence (maybe) (live)" or "Doha 1 ·
  3-word sequence (strong)".

**Try the fast test:** chant just "परसा पुनि" — two words — and
the screen should already move to Doha 1, marked "(live — maybe)".
Chant one more word ("कीन्ह") and it turns strong; chant the full
first line and it locks.

## Known limits (by design, not bugs)
- Awadhi vs standard Hindi: the recogniser hears Hindi (hi-IN); Awadhi words are matched
  fuzzily, but unusual pronunciations may not register — chant slowly and clearly.
- Group chanting / background noise / music: recognition degrades; one voice, quiet room.
- Chrome stops listening after ~60 s of continuous speech or a long pause and restarts
  itself silently; a verse or two may need re-chanting after a long gap.
- Live matching (Dec 12, 2026): in-progress (interim) speech now moves the
  highlight, Now marker, progress label and scroll **while you chant** — no
  need to stop the mic. **2 words in order** moves it tentatively
  ("(live — maybe)"), **3 words** strong, **4 words** confirmed. There
  is no % rule any more. If an interim match drops, the screen stays
  on the last matched verse — it never un-scrolls or jumps back. The
  highlight never jumps backward past a confirmed verse and never wraps
  from the last verse to the first.
- Karaoke word timing is recognition-based until the pace flow locks
  on (see §10), then pace-based: after two consecutive verse locks
  the app measures your chanting speed and lights words on a clock
  at that pace, so it lands close to the sung beat. Before the flow
  locks on, a word lights when Google's recogniser reports it, which
  lags your voice by a beat — it will not land exactly on the sung
  beat, and a misheard or skipped word may leave one word unlit
  until the next words catch up (up to 2 skipped words are
  tolerated). A word lights only in verse order; chanting a later
  word early will not light it. Flow words are always lighter orange
  (tentative) until a final result confirms them solid.
- No audio is recorded or uploaded by the app; recognition audio goes to Google's
  servers (Chrome's Web Speech API), per Chrome's design.

## Merged build (Dec 12, 2026) — what changed and how it was verified

Three versions were merged into this one file: ours (sequence-only chant
matching, karaoke, live interim follow) + the direct-upload fork (search/
jump sheet, settings preview in More, state persistence, real-audio
wiring, Kand loader, English meanings, service worker) + the zip-inner
fork (an intermediate build of the same fork). Best of all three was
kept; the full per-feature list is in the merge report.

- **Embedded vs external data:** verses stay EMBEDDED in `index.html`
  (zero-dependency launch), and `sundarkand.json` (with
  `meaning_english` for all 343 verses) ships alongside as a separate
  file. The app fetches it at startup to fill English meanings and for
  the Kand loader / service worker; if the fetch fails, the app still
  works — English falls back to Hindi with a note. No EN_A/EN_B map is
  embedded in the JS (the JSON is the single source).
- **Matching is still sequence-only, no % anywhere.** The uploaded
  fork's `%` scorer (`scoreVerse`/`evalWindow`) was NOT ported. Its
  global fallback was adapted to sequence matching (see above). The
  phonetic normaliser was updated to the newer forks' version (strips
  ऽः, nasal assimilation) plus a cache — and the uniqueness stats were
  re-checked under it, Dec 12, 2026: identical to before — 2-word
  95.1% unique (worst case 7 verses), 3-word 99.6% (worst 3), 4-word
  1 shared pair (SK-168/SK-171, worst 2).
- **Lab verification (Dec 12, 2026, jsdom + local HTTP server, 36/36
  checks passed):** 343 verses render; search "10" → Doha 10, search
  "परसा" → Doha 1, chip jumps; English fills from JSON and renders;
  "Ram Ram Ram" never matches; 2 words interim → tentative move to
  Doha 1; 3 words final → locks; 4-word chant of verse 201 from verse
  9 jumps straight there (global fallback); backward jump past a
  confirmed verse is blocked; Listen plays as a silent simulation
  with no audio files (no crash, seek advances); state saves to
  localStorage (night/size/speed/meaning/last verse/saved); Bal Kand
  tap → graceful "not added yet" toast, stays on Sundar Kand;
  `?mode=chant` opens chant mode. `node --check` clean on the app JS
  and the service worker; manifest + `sundarkand.json` parse as JSON.
- **Still to test on a real device:** everything in sections 1–4 above
  (mic + live follow on iPhone Safari/Chrome, laptop Chrome, Android),
  plus sections 5–6 (search sheet, install/offline, English meanings,
  state restore after reload). The lab checks prove the code paths;
  only a real microphone proves the recognition.
