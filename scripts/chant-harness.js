/* Lab harness for the Akhand Ramayan Chant Along matcher + pace flow.
   Dec 24, 2026 — 57 tests (17 regression from the Dec 23 suite, rebuilt
   after /tmp was wiped by a VM replacement, + 9 pace-flow tests, + 6
   Dec 24 live-audio tests: L1/L2 replay Sandeep's 94 s sample chant,
   P1 checks the pace estimator, S1/S2 check the stuck-at-Doha-60
   relocation, N1 checks the no-match hint, + 8 can't-hear tests W1–W8:
   the no-speech escalation, the restart-proof warnings, the last-verse
   hint, and the 1–2 s mic-level fast path with injected levels —
   jsdom has no AudioContext, so the level tests inject RMS values
   through __chantTest.chantMicLevelTest instead of hardware),
   + 7 simplify tests D1–D7 (Dec 24 evening: Chant Along default,
   top-row live controls, 2-word follow), + 5 viewer-trap tests
   V1–V5 (Dec 24 night: a dead live session must never block Chant
   Along — missing/ended auto-leave, stale ?live= on load lands in
   Chant Along, Leave visible in Listen mode, a live session still
   joins as a viewer), + 5 cache-freshness tests C1–C5 (Dec 24
   night: refresh must fetch fresh — _headers no-cache rules, sw.js
   shell-v5 with no shell precache, nav fetch cache:"no-store"
   before any cache read, offline fallback still stored; C5 runs
   scripts/sw-check.js, the node-level behavioural check of the
   real sw.js with stubbed Cache Storage / fetch).
   + 5 cross-Kand tests X0–X4 (Dec 26: the matcher only searched the
   Kand on screen — Sandeep chanted Kishkindha Chaupai 1 from
   Sundarkand Chaupai 59 and nothing matched; X0 proves the
   background preload warms all 7 Kands, X1/X2 jump across Kands
   both ways, X3 blocks 2/3-word jumps, X4 proves the pace flow
   engages on the new Kand after a cross-Kand lock).
   + 6 typed-search tests J1–J6 (Dec 28: Sandeep decided the jump
   box should search all 7 Kands too — it only searched the Kand on
   screen; J1/J2 prove a number and a phrase find hits across Kands,
   J3 proves a Kand-name prefix still scopes to that Kand, J4 proves
   tapping a cross-Kand hit jumps Kand with the pace carried, J5
   proves the sheet says all 7 Kands, J6 proves a keystroke stays
   cheap).
   + 4 browse-cap tests J7–J10 (Dec 28: Sandeep typed "sundar kand
   chaupai" live and the sheet stopped at Chaupai 9 — it only ever
   showed the first 40 of a 200-capped hit list; J7 proves
   "sundar kand chaupai 17" returns only Chaupai 17 in Sundar,
   J8 proves "chaupai 17" finds it across all 7 Kands, J9 proves a
   broad "chaupai" pages past 40 with "Show more" until Chaupai 17
   appears, J10 proves "doha 10" is exact while a bare "10" still
   matches any type numbered 10).
   + 9 search-anchored + listening-flow tests A1–A9 (Dec 28: Sandeep
   decided that searching/jumping to a verse first should anchor
   Chant Along — 1 word follows tentatively, 2 words lock — and
   that the listening flow should run BOTH ways: the pace flow
   keeps flowing through a recogniser dry stretch (F4 rewritten:
   the old 3 s freeze is gone, the clock now flows on, capped one
   verse ahead), and Arrow/Space/Page keys manually advance the
   verse and re-anchor. A1/A2 prove the anchored 1-word tentative
   and 2-word lock, A3 proves a new search re-anchors, A4 proves a
   strong 4-word match elsewhere still wins, A5 proves a stale
   anchor (60 s+) falls back to the global tiers, A6 proves the
   2-word lock on the next verse, A7 proves the search-first
   button, A8 proves the flow through a dry stretch, A9 proves
   manual advance and that the jump sheet keeps its keys).
   + 6 projector-focus tests K0–K5 (Dec 28: Sandeep will project
   the laptop screen at the Path — once Chant Along locks, the
   menus hide on wide screens only, leaving the side Kand list and
   the verse; K0 proves the hiding CSS lives only inside the wide
   media query, K1 proves a lock engages focus on a wide screen,
   K2 proves no focus on a narrow screen or before the first lock,
   K3 proves Esc brings the menus back first and stopping the mic
   restores them, K4 proves mouse move / verse tap exit focus
   without jumping and the next lock re-engages it, K5 proves the
   Following status pill and the highlighted side Kand list, K6
   proves the Kand progress row stays visible AND live in focus
   mode (Dec 28: it is exempt from the fade, which targets the
   bottom stack's parts instead of the stack itself).
   + 6 smooth-following tests M0–M3, M5–M6 (Dec 28: Sandeep's
   retest video matched perfectly but the screen was rough and
   jumpy — every advance snapped, a 700 ms re-check fired a second
   scroll, focus flickered, every advance flashed the card; M0
   proves the chant scroll is smooth with a fixed 30% anchor and
   only a very long jump snaps, M1 proves a tentative interim move
   does not scroll while the confirming final scrolls exactly once
   with no re-check double-scroll, M2 proves rapid confirmed
   advances retarget one glide with no queue, M3 proves focus stays
   locked through >8 s of heard-but-unmatched words, M5 proves no
   whole-card flash on a chant advance while Listen keeps it, M6
   proves each advance glides the next verse into the same 30%
   anchor spot). K4 was updated the same day: mouse move no longer
   exits focus (a laptop mouse moves constantly) and K0 now proves
   the hiding is a fade, never display:none.
   + 8 tests G0–G4, T1–T3 (Dec 31: Sandeep's Path-eve ask — the top
   row leads with Chant Along, then Share live, then search; the
   flow gets a speed dial once locked; a lost lock is recovered by
   tapping the verse about to be spoken. G0 proves the row order,
   G1 proves the speed row is hidden until the flow runs, G2 proves
   2.0x doubles the clock rate without jumping the highlight, G3
   proves verification still wins at 2.0x and the 3-verse cap holds,
   G4 proves the speed resets on mic stop and Kand switch, T1 proves
   a tap with no pace yet still needs 2 locks, T2 proves 1 word
   follows and 2 words lock and re-engage the flow after a tap, T3
   proves the no-match hint names the tap-the-upcoming-verse action;
   F8 was rewritten for tap-to-anchor: the tap counts as the first
   lock when a pace is measured, so the anchor lock re-engages the
   flow.)
   + 3 false-lock-break tests FL1–FL3 (Jan 1, 2027: Sandeep's live test
   locked Sundar Kand Chaupai 1 while the chant was at Chaupai 10+ —
   the local window trapped it, the 3-failed-finals escape never fires
   on sung audio, and any 1-word hit resets the 20 s timer; FL1 proves
   a strong far match on interims breaks the window on the 4th result,
   FL2 proves a weak far match never does, FL3 proves the break re-locks
   on the new verse and the window re-engages there).
   + 1 boot-restore test BOOT1 (Jan 1, 2027: saveState always stored
   kand but loadState never read it, so a fresh open always landed on
   Sundar Kand; BOOT1 proves a fresh open restores the saved Kand).
   + 3 overall-progress tests O1–O3 (Jan 1, 2027: a second bar above
   the per-Kand line shows verses finished over the whole 6,173,
   with one tick per Kand boundary; O1 proves the math, O2 proves the
   six tick positions, O3 proves it stays live in focus mode).
   + 1 focus test O4 (Jan 1, 2027: the overall bar stays visible in
   desktop focus mode — both bars, never one; the desktop focus fade
   used to exempt only the Kand row).
   + 2 dial tests G5–G6 (Jan 1, 2027: the flow-speed dial is always
   visible in Chant Along — muted until the flow runs, buttons live
   so the speed can be pre-set — and a set speed sticks across mic
   stop and Kand switch; G5 proves the visibility and pre-set, G6
   proves the stickiness from the dial). G4 was rewritten to the new
   stickiness spec (it used to assert the Dec 31 reset), and G1 was
   renamed to muted (it used to say hidden).
   The runner supports HARNESS_ONLY (comma-separated name prefixes)
   to run the suite in chunks (Jan 1, 2027: the full run OOMs small
   VMs because jsdom pages accumulate; closing pages after each test
   was tried and reverted — async callbacks outlive the test and crash
   against the closed window).
   Run: cd scripts && npm install jsdom && node chant-harness.js
   Loads index.html in jsdom, drives window.__chantTest directly — no
   microphone, no browser. Fake clock: the harness sets the flow time
   override (flowSetTime) and drives flowTick(now) deterministically;
   the real 100ms flow interval is harmless (same fake time, idempotent).
   Exit code 0 = all tests pass. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const DIR = path.resolve(__dirname, ".."); // repo root (this file lives in scripts/)
const HTML = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const T0 = 1000000; // fake-time base (ms)

/* Normalize a kand JSON the same way normalizeVerse() in the app does. */
function normalizeKand(file) {
  const d = JSON.parse(fs.readFileSync(file, "utf8"));
  const arr = Array.isArray(d) ? d : d.verses;
  return arr.map((raw, pos) => {
    if (!raw) return null;
    const kind = (raw.kind || raw.type || "chaupai").toLowerCase();
    let type = raw.type || "Verse";
    if (raw.text_devanagari !== undefined) {
      const label = type.charAt(0).toUpperCase() + type.slice(1);
      type = raw.doha_label ? label + " " + raw.doha_label
        : label + " " + (typeof raw.number === "number" && raw.number > 0 ? raw.number : (raw.sub_number || pos + 1));
    }
    const dur = typeof raw.dur === "number" ? raw.dur
      : (kind === "shloka" ? 12 : kind === "doha" || kind === "soratha" ? 13 : kind === "chhand" ? 17 : 14);
    return {
      id: raw.id || ("V-" + (pos + 1)), type, kind, dur,
      awadhi: raw.awadhi || raw.text_devanagari || "",
      translit: raw.translit || raw.transliteration_roman || "",
      hi: raw.hi || raw.meaning_hindi || "",
      en: raw.en || raw.meaning_english || "",
      audio: raw.audio || null, start: null, end: null,
    };
  }).filter(Boolean);
}
const BAL = normalizeKand(path.join(DIR, "kands/bal-kand.json"));
const KISH = normalizeKand(path.join(DIR, "kands/kishkindha-kand.json"));

/* opts: {url} to load a different URL (e.g. a stale ?live= link),
   {liveApi} a function (code) => the JSON the /api/live/* GET
   should answer with (missing / ended / live state). Without
   liveApi, /api/live/* falls through to the disk read and rejects,
   as before — Live Share is never hit for real.
   {wide: true} makes matchMedia answer the wide-screen query, so
   projector-focus tests run as a laptop viewport; without it every
   query answers false, i.e. a phone viewport. */
function newPage(opts) {
  opts = opts || {};
  const dom = new JSDOM(HTML, {
    url: opts.url || "https://akhand-ramayan.pages.dev/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      /* opts.seedState: pre-seed localStorage before boot runs, so a
         test can check what a fresh open restores (BOOT1). */
      if (opts.seedState) {
        try { window.localStorage.setItem("rcm_state_v1", JSON.stringify(opts.seedState)); } catch (_) {}
      }
      window.matchMedia = (q) => ({
        /* The CSS writes min-width:900px (no space); the app's own
           isDesktop check writes it spaced. Match either, so a wide
           page really is a laptop viewport (Jan 1, 2027: the old
           spaced-only pattern never matched the CSS, so the desktop
           focus rules never applied in the lab). */
        matches: opts.wide ? /min-width:\s*900px/.test(q) : false, media: q,
        addListener() {}, removeListener() {},
        addEventListener() {}, removeEventListener() {},
        dispatchEvent() { return false; },
      });
      window.scrollTo = () => {};
      if (window.Element && window.Element.prototype) {
        window.Element.prototype.scrollTo = () => {};
        window.Element.prototype.scrollIntoView = () => {};
      }
      /* Serve the app's own data files from disk (startup English
         meanings + Kand lazy-load). Live Share /api/* is never hit. */
      window.fetch = (url) => {
        const u = String(url).split("?")[0];
        const p = u.replace(/^https?:\/\/[^/]+/, "");
        if (opts.liveApi && /^\/api\/live\/[A-Za-z0-9]{6}/.test(p)) {
          const code = p.split("/")[3].toUpperCase();
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(opts.liveApi(code)) });
        }
        const file = path.join(DIR, decodeURIComponent(p));
        return new Promise((resolve, reject) => {
          fs.readFile(file, "utf8", (err, data) => {
            if (err) return reject(err);
            resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(data)) });
          });
        });
      };
    },
  });
  const { window } = dom;
  const CT = window.__chantTest;
  if (!CT) throw new Error("page did not load __chantTest");
  return { dom, window, CT, document: window.document };
}

/* ---- helpers ---- */
function litCounts(document) {
  const a = document.querySelector(".verse.active");
  if (!a) return { sung: 0, tent: 0, total: 0 };
  const kws = a.querySelectorAll(".awadhi .kw");
  let sung = 0, tent = 0;
  kws.forEach((s) => {
    if (s.classList.contains("sung")) sung++;
    else if (s.classList.contains("tent")) tent++;
  });
  return { sung, tent, total: kws.length };
}
function verseWords(CT, i) { return CT.normWords(CT.VERSES[i].awadhi); }
function contentWordIdx(CT, i) {
  const ws = verseWords(CT, i);
  const out = [];
  ws.forEach((w, k) => { if (!CT.isStopWord(w)) out.push(k); });
  return out;
}
/* First n words of verse i (default 8) — enough for a 3+ word lock. */
function headWords(CT, i, n) {
  return verseWords(CT, i).slice(0, n || 8).join(" ");
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg || "assertion failed");
}
function approx(a, b, tol, msg) {
  if (Math.abs(a - b) > tol) throw new Error((msg || "approx failed") + " (got " + a + ", want ~" + b + ")");
}
/* Put the page in Chant Along at verse `verseIdx` of `verses` (kand
   `kandIdx`), with the fake clock at `baseTime`. Clean flow state. */
function chantAt(CT, kandIdx, verses, verseIdx, baseTime) {
  CT.chantMode = true;
  CT.chantListening = true;
  CT.flowSetTime(baseTime);
  CT.applyKandData(kandIdx, verses, verseIdx);
}
/* Feed a recogniser result. Mirrors onresult exactly: a final result
   is noted for the pace measurement (flowNoteFinal, with the final's
   own word count) before matching; an interim is not — it is a
   prefix of the current utterance, so counting it would double-count
   the same words. Tests that feed an accumulated buffer as a final
   (the Dec 24 sample test) call matchHeard + flowNoteFinal directly
   instead, so the noted count is the new final's words, not the
   buffer's. */
function feed(CT, text, isFinal, now) {
  CT.flowSetTime(now);
  if (isFinal) CT.flowNoteFinal(CT.normWords(text).length, now);
  CT.matchHeard(text, !!isFinal);
}
function tick(CT, now) {
  CT.flowSetTime(now);
  CT.flowTick(now);
}
/* Lock verse i (final, from the current position) and return the
   confirmed word count afterwards. */
function lockVerse(CT, i, now) {
  feed(CT, headWords(CT, i, 8), true, now);
  return CT.chantWordConfirmed;
}
/* Find 2 content words from a verse >= fromIdx+2 that do NOT also
   match verse fromIdx+1 (so a 2-word tentative cannot land there). */
function distantWords(CT, fromIdx) {
  for (let j = fromIdx + 2; j <= Math.min(fromIdx + 8, CT.VERSES.length - 1); j++) {
    const ci = contentWordIdx(CT, j);
    if (ci.length < 2) continue;
    const ws = verseWords(CT, j);
    const pair = [ws[ci[0]], ws[ci[1]]];
    if (CT.seqRun(pair, verseWords(CT, fromIdx + 1)) < 2) return { words: pair.join(" "), verse: j };
  }
  throw new Error("no distant 2-word pair found from verse " + fromIdx);
}

/* ---- test runner ---- */
const results = [];
async function test(name, fn) {
  /* HARNESS_ONLY (comma-separated name prefixes, e.g. HARNESS_ONLY=R,F)
     runs a subset — the full suite OOMs small VMs because jsdom pages
     accumulate; run it in chunks and every test still runs once. */
  if (process.env.HARNESS_ONLY) {
    const only = process.env.HARNESS_ONLY.split(",");
    if (!only.some((p) => name.startsWith(p.trim()))) return;
  }
  try {
    await fn();
    results.push({ name, ok: true });
    console.log("  PASS " + name);
  } catch (e) {
    results.push({ name, ok: false, err: e });
    console.log("  FAIL " + name + " — " + (e && e.message));
  }
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function main() {
  console.log("== Regression (Dec 23 suite, rebuilt) ==");

  await test("R1 clip BK-039 lands (Bal 0:10)", () => {
    const { CT } = newPage();
    const target = BAL.findIndex((v) => v.id === "BK-039");
    chantAt(CT, 0, BAL, 0, T0);
    feed(CT, BAL[target].awadhi, true, T0);
    assert(CT.idx === target, "idx=" + CT.idx + " want " + target);
  });
  await test("R2 clip BK-1010 lands (Bal 3:45)", () => {
    const { CT } = newPage();
    const target = BAL.findIndex((v) => v.id === "BK-1010");
    chantAt(CT, 0, BAL, 0, T0);
    feed(CT, headWords(CT, target, 14), true, T0);
    assert(CT.idx === target, "idx=" + CT.idx + " want " + target);
  });
  await test("R3 clip BK-1855 lands (Bal 7:00)", () => {
    const { CT } = newPage();
    const target = BAL.findIndex((v) => v.id === "BK-1855");
    chantAt(CT, 0, BAL, 0, T0);
    feed(CT, headWords(CT, target, 14), true, T0);
    assert(CT.idx === target, "idx=" + CT.idx + " want " + target);
  });
  await test("R4 clip SK-149 lands (Sundar 16:00)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    feed(CT, headWords(CT, 148, 12), true, T0);
    assert(CT.idx === 148, "idx=" + CT.idx + " want 148");
  });
  await test("R5 fast 2-word interim advances to the immediately next verse", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    const ci = contentWordIdx(CT, 9);
    const pair = [verseWords(CT, 9)[ci[0]], verseWords(CT, 9)[ci[1]]].join(" ");
    feed(CT, pair, false, T0 + 500);
    assert(CT.idx === 9, "idx=" + CT.idx + " want 9");
    assert(CT.chantLiveTentative === true, "advance should be tentative");
  });
  await test("R6 repeat stays on the same verse and re-lights it", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    feed(CT, headWords(CT, 8, 8), true, T0 + 5000);
    assert(CT.idx === 8, "idx=" + CT.idx + " want 8");
    assert(CT.chantWordConfirmed > 0, "words should be lit");
  });
  await test("R7 distant 2-word guess cannot jump 2+ verses ahead", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    const d = distantWords(CT, 8);
    feed(CT, d.words, false, T0 + 500);
    assert(CT.idx === 8, "idx=" + CT.idx + " want 8 (blocked jump to " + d.verse + ")");
  });
  await test("R8 3-word match still moves 2 verses ahead", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    const ci = contentWordIdx(CT, 10);
    const trio = [verseWords(CT, 10)[ci[0]], verseWords(CT, 10)[ci[1]], verseWords(CT, 10)[ci[2]]].join(" ");
    feed(CT, trio, false, T0 + 500);
    assert(CT.idx === 10, "idx=" + CT.idx + " want 10");
  });
  await test("R9 viewer follows the host to a verse", () => {
    const { CT, document } = newPage();
    CT.liveApplyState({ kand: 4, idx: 10, type: "Doha 2", live: true });
    assert(CT.idx === 10, "idx=" + CT.idx + " want 10");
    assert(document.getElementById("chantLineText").textContent.indexOf("Following live") >= 0,
      "chant line should say Following live");
  });
  await test("R10 viewer follows the host across Kands", async () => {
    const { CT } = newPage();
    CT.liveViewer = true; // viewer mode (liveStartViewer would also fetch + poll)
    CT.liveApplyState({ kand: 0, idx: 5, type: "Chaupai", live: true });
    // Bal Kand JSON is ~1.8MB; fetch + parse + normalize takes ~200ms
    // alone, longer under the full suite's load — poll rather than sleep.
    let ok = false;
    for (let i = 0; i < 60; i++) {
      await sleep(50);
      if (CT.currentKand === 0 && CT.idx === 5) { ok = true; break; }
    }
    assert(ok, "kand=" + CT.currentKand + " want 0, idx=" + CT.idx + " want 5");
  });
  await test("R11 viewer shows the end message", () => {
    const { CT, document } = newPage();
    CT.liveApplyState({ end: true });
    assert(document.getElementById("chantLineText").textContent.indexOf("Live session ended") >= 0,
      "chant line should say the session ended");
  });
  await test("R12 end signal takes precedence over idx (Dec 23 bug fix)", () => {
    const { CT, document } = newPage();
    CT.liveApplyState({ end: true, idx: 10, kand: 4 });
    assert(CT.idx === 0, "idx=" + CT.idx + " want 0 (end wins, no follow)");
    assert(document.getElementById("chantLineText").textContent.indexOf("Live session ended") >= 0,
      "chant line should say the session ended");
  });
  await test("R13 cold start jumps to a mid-Kand verse (global fallback)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    feed(CT, headWords(CT, 100, 12), true, T0);
    assert(CT.idx === 100, "idx=" + CT.idx + " want 100");
  });
  await test("R14 'Ram Ram Ram' never matches", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    feed(CT, "राम राम राम", false, T0);
    feed(CT, "राम राम राम", true, T0 + 500);
    assert(CT.idx === 0, "idx=" + CT.idx + " want 0");
    assert(CT.chantConfident === false, "must not be confident");
  });
  await test("R15 wrong tentative is corrected by the next words", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    const ci = contentWordIdx(CT, 9);
    const pair = [verseWords(CT, 9)[ci[0]], verseWords(CT, 9)[ci[1]]].join(" ");
    feed(CT, pair, false, T0 + 500);
    assert(CT.idx === 9, "tentative advance to 9 first, idx=" + CT.idx);
    feed(CT, headWords(CT, 8, 12), true, T0 + 1500);
    assert(CT.idx === 8, "corrected back to 8, idx=" + CT.idx);
  });
  await test("R16 re-chanting the previous verse steps back exactly one", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    lockVerse(CT, 9, T0 + 5000);
    assert(CT.idx === 9, "should be on 9 first, idx=" + CT.idx);
    // Verse 8's first 12 words (run 4+ on v8). Before the Dec 24 fix
    // this tripped the global-scan quirk: verse 168 fuzzy-matches
    // with a 3-run and won before the step-back check ran, jumping
    // far forward instead of stepping back one. The step-back now
    // runs before the global scan, so all 12 words must land on 8.
    feed(CT, headWords(CT, 8, 12), true, T0 + 10000);
    assert(CT.idx === 8, "stepped back to 8, idx=" + CT.idx);
  });
  await test("R17 backward jump past a confirmed verse is blocked", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 10, T0);
    lockVerse(CT, 10, T0);
    feed(CT, headWords(CT, 8, 12), true, T0 + 5000);
    assert(CT.idx === 10, "idx=" + CT.idx + " want 10 (no jump back to 8)");
  });

  console.log("== Pace flow (new, Dec 24) ==");
  /* Shared flow setup: lock verse 8 at T0, lock verse 9 at T0+dt with
     dt chosen so the measured pace is exactly 2 words/sec. Pace is
     measured from the finals' words now (flowNoteFinal): each
     lockVerse final carries 8 words, so two locks dt apart measure
     8 words / dt — dt = 4000 ms gives 2 wps. Returns
     { CT, document, i, dt, C2, W2 } — the flow is active on verse 9. */
  function flowSetup() {
    const { CT, document } = newPage();
    const i = 8;
    chantAt(CT, 4, CT.VERSES, i, T0);
    lockVerse(CT, i, T0);
    const W2 = verseWords(CT, i + 1).length;
    const dt = 4000; // 8 words per lock, 2 locks, 8 words / 4 s = 2 wps
    const C2 = lockVerse(CT, i + 1, T0 + dt);
    assert(CT.flowActive === true, "flow should be active after 2 locks");
    approx(CT.flowPace, 2, 0.05, "pace should be ~2 wps");
    return { CT, document, i, dt, C2, W2 };
  }

  await test("F1 no flow before 2 locks", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0);
    assert(CT.flowActive === false, "flow must not start after 1 lock");
    assert(CT.flowLocks === 1, "flowLocks=" + CT.flowLocks + " want 1");
    tick(CT, T0 + 1000);
    tick(CT, T0 + 2000);
    assert(CT.flowPredicted === 0, "no pace yet, predicted must be 0");
    assert(CT.idx === 8, "idx must stay 8");
  });
  await test("F2 words light progressively on the clock, no new results", () => {
    const { CT, document, dt, C2 } = flowSetup();
    const t0 = litCounts(document);
    assert(t0.sung === C2, "confirmed words lit solid: sung=" + t0.sung + " want " + C2);
    assert(t0.tent === 0, "nothing tentative yet right after the lock");
    tick(CT, T0 + dt + 1000);
    const t1 = litCounts(document);
    assert(t1.tent === 2, "after 1s at 2 wps, 2 tentative words: got " + t1.tent);
    assert(t1.sung === C2, "confirmed count unchanged");
    tick(CT, T0 + dt + 2000);
    const t2 = litCounts(document);
    assert(t2.tent === 4, "after 2s at 2 wps, 4 tentative words: got " + t2.tent);
    assert(CT.idx === 9, "still on verse 9");
  });
  await test("F3 the verse advances on the clock at the measured pace", () => {
    const { CT, document, dt, i } = flowSetup();
    let advancedAt = -1;
    for (let t = 0; t <= 20000; t += 100) {
      const now = T0 + dt + t;
      if (t % 2000 === 0) feed(CT, "राम राम", false, now); // non-matching result: resets the silence clock only
      tick(CT, now);
      if (CT.idx >= i + 2 && advancedAt < 0) advancedAt = t;
    }
    assert(advancedAt >= 0, "verse never advanced on the clock");
    /* Dec 28: the cap is 3 verses ahead now (was 1), so in 20 s at
       2 wps the clock reaches verse i+3 (19-word verse 9 ends at
       ~5.5 s, 20-word verse 10 at ~15.5 s), not just i+2. */
    assert(CT.idx === i + 3, "idx=" + CT.idx + " want " + (i + 3));
    assert(CT.flowActive === true, "flow still active after the clock advance");
    assert(CT.flowLastVerified === i + 1, "advance was tentative, last verified stays " + (i + 1));
    const lit = litCounts(document);
    assert(lit.tent > 0, "new verse has tentatively lit words");
  });
  await test("F4 the flow keeps flowing through a recogniser dry stretch (Dec 28: no 3 s freeze)", () => {
    const { CT, document, dt } = flowSetup();
    tick(CT, T0 + dt + 1000);
    tick(CT, T0 + dt + 2000);
    const before = litCounts(document);
    /* No results at all past the old 3 s freeze point: the clock
       must keep lighting / advancing, never freeze. */
    tick(CT, T0 + dt + 4000);
    tick(CT, T0 + dt + 6000);
    const after = litCounts(document);
    assert(CT.flowFrozen === false, "flow must never freeze in a dry stretch");
    assert(CT.flowActive === true, "flow must stay active through the silence");
    assert(after.tent > before.tent || CT.idx === 10,
      "clock must keep lighting/advancing past 3 s, tent " + before.tent + " -> " + after.tent + ", idx=" + CT.idx);
    assert(CT.idx <= 12, "cap: never more than 3 verses ahead of the last verified verse (9), idx=" + CT.idx);
    /* The next heard words re-verify against the clock verse. */
    const cur = CT.idx;
    feed(CT, headWords(CT, cur, 6), false, T0 + dt + 6500);
    assert(CT.flowActive === true, "flow must stay active after the re-verifying result");
    assert(CT.flowFrozen === false, "still not frozen");
    assert(CT.idx === cur, "re-verification must hold the clock verse, idx=" + CT.idx);
  });
  await test("F5 a verifying result re-anchors the clock and corrects drift", () => {
    const { CT, dt, C2 } = flowSetup();
    tick(CT, T0 + dt + 3000); // clock now at C2+6
    approx(CT.flowPredicted, C2 + 6, 0.01, "clock should be at C2+6 before the result");
    /* Interim with the first C2+2 words of the verse: heard position
       C2+2, which is 4 words behind the clock (> 3-word tolerance). */
    const ws = verseWords(CT, 9);
    const heard = ws.slice(0, C2 + 2).join(" ");
    const expected = CT.wordProgress(CT.normWords(heard), ws, 0);
    feed(CT, heard, false, T0 + dt + 3000);
    approx(CT.flowPredicted, expected, 0.5, "clock should re-anchor to the heard position");
    assert(CT.flowActive === true, "flow still active after re-anchor");
    tick(CT, T0 + dt + 3500);
    assert(CT.flowPredicted > expected, "clock flows forward again from the re-anchored position");
  });
  await test("F6 a jump 3 verses ahead fast-forwards the flow instead of stopping it (Dec 28)", () => {
    const { CT, document, dt, i } = flowSetup();
    feed(CT, headWords(CT, i + 3, 12), true, T0 + dt + 1000);
    assert(CT.idx === i + 3, "matcher snapped to the jump verse, idx=" + CT.idx);
    /* Dec 28 video fix: a result ahead of the clock is the
       recogniser catching up late, not a reason to stop — the flow
       fast-forwards to the jump verse and keeps flowing. The old
       behaviour (stop + 2 fresh locks) was the stall. */
    assert(CT.flowActive === true, "flow must stay active after the jump");
    assert(CT.flowDisabled === false, "no disable latch any more");
    assert(CT.flowLastVerified === i + 3, "clock fast-forwarded to the jump verse, flowLastVerified=" + CT.flowLastVerified);
    assert(CT.flowLocks === 3, "the jump lock counts, flowLocks=" + CT.flowLocks);
    const before = litCounts(document);
    tick(CT, T0 + dt + 2000);
    tick(CT, T0 + dt + 3000);
    assert(CT.idx === i + 3, "clock still on the jump verse 2 s later, idx=" + CT.idx);
    const after = litCounts(document);
    assert(after.tent > before.tent, "clock keeps lighting after the fast-forward (tent " + before.tent + " -> " + after.tent + ")");
    assert(CT.flowActive === true, "flow still active after the ticks");
  });
  await test("F7 the flow never gets more than 3 verses ahead of the last verified verse (Dec 28)", () => {
    const { CT, document, dt, i } = flowSetup();
    let maxIdx = i + 1;
    for (let t = 0; t <= 40000; t += 100) {
      const now = T0 + dt + t;
      if (t % 2000 === 0) feed(CT, "राम राम", false, now);
      tick(CT, now);
      if (CT.idx > maxIdx) maxIdx = CT.idx;
    }
    /* Dec 28: the cap is 3 verses ahead (was 1) — in 40 s at 2 wps
       the clock reaches i+4 (19+20+21 words ≈ 30 s) and holds there. */
    assert(maxIdx === i + 4, "max idx reached=" + maxIdx + " want " + (i + 4));
    assert(CT.idx === i + 4, "idx=" + CT.idx + " want " + (i + 4));
    assert(CT.flowActive === true, "flow still active (capped, not stopped)");
    assert(CT.flowLastVerified === i + 1, "last verified stays " + (i + 1));
    const lit = litCounts(document);
    assert(lit.tent === lit.total, "capped verse fully lit tentatively: tent=" + lit.tent + "/" + lit.total);
  });
  await test("F8 tap-to-anchor stops the flow clock but the anchor lock re-engages it (Dec 31)", () => {
    const { CT, document, i } = flowSetup();
    assert(CT.flowActive === true, "flow active before the tap");
    const verses = document.querySelectorAll(".verse");
    verses[i + 3].click();
    assert(CT.flowActive === false, "flow must stop on tap-to-anchor");
    assert(CT.idx === i + 3, "idx=" + CT.idx + " want " + (i + 3));
    assert(CT.flowLocks === 1, "the tap counts as the first lock (pace carried), flowLocks=" + CT.flowLocks);
    approx(CT.flowPace, 2, 0.05, "pace must carry across the tap");
    /* One anchor lock — 2+ words of the tapped verse as a final — re-engages the flow. */
    lockVerse(CT, i + 3, T0 + 6000);
    assert(CT.flowActive === true, "the anchor lock must re-engage the flow");
    assert(CT.flowLastVerified === i + 3, "flowLastVerified=" + CT.flowLastVerified + " want " + (i + 3));
  });
  await test("F9 the flow survives a simulated recogniser restart", () => {
    const { CT, document, dt, C2 } = flowSetup();
    CT.teardownRecognition(); // what the ~60s onend restart does to the old recogniser
    assert(CT.flowActive === true, "flow still active after the teardown");
    tick(CT, T0 + dt + 1000);
    const t1 = litCounts(document);
    tick(CT, T0 + dt + 2000);
    const t2 = litCounts(document);
    assert(t2.tent > t1.tent, "clock kept flowing across the restart (tent " + t1.tent + " -> " + t2.tent + ")");
    feed(CT, headWords(CT, 9, 6), false, T0 + dt + 2000);
    assert(CT.flowActive === true, "flow still active after the verifying result");
    assert(CT.flowFrozen === false, "not frozen");
    void C2;
  });

  console.log("== Flow speed control + tap-to-anchor (Dec 31) ==");
  /* Sandeep's Dec 31 ask: the top row should lead with Chant Along,
     then Share live, then search; once locked, the flow needs a
     speed dial (faster/slower than the measured pace, display
     only — verification still wins); and when the lock is lost,
     tapping the verse about to be spoken must anchor there and
     follow from it (1 word follows, 2 lock), with the flow
     re-engaging on that anchor lock instead of needing 2 fresh
     locks. G0 proves the row order, G1–G4 the speed control,
     T1–T3 the tap-to-anchor. */

  await test("G0 top row order: Chant Along, Share live, Search, Listen, meaning, Offline", () => {
    const { document } = newPage();
    const kids = Array.from(document.querySelector(".control-bar").children).map((el) => el.id);
    assert(kids.join(",") === "modeChantBtn,liveTop,chantSearchBtn,modeListenBtn,meaningSel,offlineBtn",
      "row order must be Chant Along, live, search, Listen, meaning, Offline — got " + kids.join(","));
  });

  await test("G1 flow speed row is muted until the flow runs, then goes full at 1.0x", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    const row = document.getElementById("flowSpeedRow");
    assert(row, "flowSpeedRow must exist in the chant bar");
    assert(!row.classList.contains("on"), "speed row must be muted before the flow");
    assert(document.getElementById("flowSpeedVal").textContent === "1.0×", "value must start at 1.0x");
    lockVerse(CT, 8, T0);
    assert(!row.classList.contains("on"), "speed row must stay muted after 1 lock");
    lockVerse(CT, 9, T0 + 4000);
    assert(CT.flowActive === true, "flow must be active after 2 locks");
    assert(row.classList.contains("on"), "speed row must show once the flow runs");
  });

  await test("G2 2.0x doubles the clock rate and does not jump the highlight", () => {
    const { CT, document } = flowSetup(); // pace 2 wps on verse 9 (19 words)
    const p0 = CT.flowPredicted;
    tick(CT, T0 + 5000);
    const p1 = CT.flowPredicted;
    approx(p1 - p0, 2, 0.05, "1.0x must light ~2 words per second");
    CT.flowSetSpeed(2);
    assert(CT.flowSpeedMul === 2, "multiplier must be 2");
    assert(document.getElementById("flowSpeedVal").textContent === "2.0×", "value must read 2.0x");
    const p2 = CT.flowPredicted;
    approx(p2, p1, 0.05, "changing speed must not jump the highlight");
    tick(CT, T0 + 6000);
    const p3 = CT.flowPredicted;
    approx(p3 - p2, 4, 0.05, "2.0x must light ~4 words per second");
    assert(CT.idx === 9, "clock must still be on verse 9, idx=" + CT.idx);
  });

  await test("G3 verification still wins at 2.0x and the 3-verse cap holds", () => {
    const { CT } = flowSetup();
    CT.flowSetSpeed(2);
    /* Run the clock far ahead at double speed: it must stop at the
       3-ahead cap (last verified 9 -> 12) and stay active. */
    for (let t = 5000; t <= 40000; t += 1000) tick(CT, T0 + t);
    assert(CT.flowActive === true, "flow must stay active at 2.0x");
    assert(CT.idx === 12, "cap must hold at last verified + 3, idx=" + CT.idx);
    /* A final for the clock verse re-verifies at 2.0x. */
    feed(CT, headWords(CT, 12, 8), true, T0 + 41000);
    assert(CT.flowActive === true, "re-verification must keep the flow active");
    assert(CT.flowLastVerified === 12, "the final must verify the clock verse, flowLastVerified=" + CT.flowLastVerified);
    assert(CT.idx === 12, "idx=" + CT.idx + " want 12");
  });

  await test("G4 a set flow speed sticks across mic stop and Kand switch (Jan 1: the person set it, they know the speed)", () => {
    const { CT } = flowSetup();
    CT.flowSetSpeed(1.5);
    assert(CT.flowSpeedMul === 1.5, "multiplier must be 1.5");
    CT.stopChant(true); // mic off ends the flow session, not the speed choice
    assert(CT.flowSpeedMul === 1.5, "mic stop must NOT reset the speed");
    assert(CT.flowActive === false, "flow must be off after mic stop");
    const s2 = flowSetup();
    s2.CT.flowSetSpeed(0.5);
    assert(s2.CT.flowSpeedMul === 0.5, "multiplier must be 0.5");
    s2.CT.applyKandData(0, BAL, 0); // Kand switch
    assert(s2.CT.flowSpeedMul === 0.5, "Kand switch must NOT reset the speed");
    assert(s2.CT.flowPace > 0, "the measured pace still carries across the Kand switch");
  });

  await test("T1 tap-to-anchor with no pace yet still needs 2 locks", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    lockVerse(CT, 8, T0); // 1 lock, no pace (needs 2 finals spanning 2 s)
    assert(CT.flowPace === 0, "no pace after a single final");
    const verses = document.querySelectorAll(".verse");
    verses[11].click();
    assert(CT.idx === 11, "tap must jump to verse 11");
    assert(CT.flowLocks === 0, "no pace: the tap must not count as a lock");
    lockVerse(CT, 11, T0 + 1000);
    assert(CT.flowActive === false, "flow must not start after 1 post-tap lock");
    lockVerse(CT, 12, T0 + 5000);
    assert(CT.flowActive === true, "flow must start after the 2nd post-tap lock");
  });

  await test("T2 after a tap, 1 word follows tentatively and 2 words lock and re-engage the flow", () => {
    const { CT, document } = flowSetup();
    const verses = document.querySelectorAll(".verse");
    verses[14].click();
    assert(CT.idx === 14, "tap must jump to verse 14");
    assert(CT.chantAnchorIdx === 14, "tap must anchor on verse 14");
    /* 1 content word unique to the tapped verse, interim: tentative. */
    feed(CT, uniqueWordNear(CT, 14, 9, 18), false, T0 + 5000);
    assert(CT.idx === 14, "1 word must hold the tapped verse, idx=" + CT.idx);
    assert(CT.chantLiveTentative === true, "the 1-word follow must be tentative");
    /* 2 content words, final: locks it and re-engages the flow. */
    feed(CT, firstContentWords(CT, 14, 2), true, T0 + 6000);
    assert(CT.chantWordConfirmed > 0, "2 anchored words must confirm words on a final");
    assert(CT.flowActive === true, "the 2-word anchor lock must re-engage the flow");
    assert(CT.flowLastVerified === 14, "flowLastVerified=" + CT.flowLastVerified + " want 14");
  });

  await test("T3 the no-match hint tells the user to tap the verse about to be spoken", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const line = () => document.querySelector("#chantLineText").textContent;
    for (let t = 3000; t <= 12000; t += 3000) {
      feed(CT, "कलम किताब मेज़ कुर्सी", true, T0 + t);
    }
    assert(/can't match/.test(line()), "no-match hint must still show after 8 s: " + line());
    assert(/about to be spoken/.test(line()), "hint must name the tap-the-upcoming-verse action: " + line());
  });

  console.log("== Pace flow continuation + local window (Dec 28) ==");
  /* Sandeep's Dec 28 video (45 s, Sundarkand Chaupai 17, audio on
     the laptop itself): the recogniser delivered the words 10–15 s
     late, the flow stopped on the late results (disagreement stop
     + disable latch + the tick killing it when the matcher moved)
     and the screen sat on verse 2/3 while the audio went on to
     verses 4 and 5. These tests replay that shape in the lab: lock
     Chaupai 17, feed late behind-verses, go silent, and assert the
     flow never stops, never rewinds, and keeps advancing on pace —
     the whole current verse shown as current throughout. After a
     lock the matcher also stays inside a small local window
     (locked verse + next ~4, same Kand): a 1–2 word match there
     confirms, a far-away same-word match cannot pull it away, and
     only a sustained local failure re-opens the whole-book search. */
  function activeText(document) {
    const a = document.querySelector(".verse.active .awadhi");
    return a ? a.textContent : "";
  }

  await test("Y1 Dec 28 video case: late behind-results do not stop or stall the flow", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 101, T0); // SK-102, the video's verse 2
    lockVerse(CT, 101, T0);
    lockVerse(CT, 102, T0 + 4000); // SK-103, the video's verse 3 — flow active, pace 2 wps
    assert(CT.flowActive === true, "flow must be active after 2 locks");
    tick(CT, T0 + 10000); // clock advances 102 -> 103 on pace (~9.5 s)
    assert(CT.idx >= 103, "clock must have advanced past 102, idx=" + CT.idx);
    /* Late final for verse 102 arrives while the clock is on 103 —
       the exact stall trigger in the video: the old code stopped
       the flow here (disagreement) and never came back. */
    feed(CT, headWords(CT, 102, 8), true, T0 + 10000);
    assert(CT.flowActive === true, "a late behind-result must not stop the flow");
    assert(CT.flowDisabled === false, "no disable latch");
    assert(CT.idx >= 102, "screen must not rewind before 102, idx=" + CT.idx);
    /* Silence: the clock must keep advancing on pace, not sit. */
    for (let t = 11000; t <= 30000; t += 1000) tick(CT, T0 + t);
    assert(CT.flowActive === true, "flow must stay active through the silence");
    assert(CT.idx >= 104, "clock must have advanced past 103 on pace, idx=" + CT.idx);
    assert(CT.idx <= 105, "cap: never more than 3 ahead of the last verified verse (102), idx=" + CT.idx);
    /* A later strong match re-verifies rather than stalling. */
    feed(CT, headWords(CT, 104, 8), true, T0 + 31000);
    assert(CT.flowActive === true, "re-verification must keep the flow active");
    assert(CT.idx >= 104, "idx=" + CT.idx + " want >= 104");
    for (let t = 32000; t <= 45000; t += 1000) tick(CT, T0 + t);
    assert(CT.flowActive === true, "flow must stay active to the end");
    assert(CT.flowDisabled === false, "still no disable latch");
    assert(CT.idx >= 105, "clock must have advanced through the silence, idx=" + CT.idx);
    const at = activeText(document);
    assert(at.indexOf(CT.VERSES[CT.idx].awadhi.slice(0, 8)) === 0,
      "the whole current verse must be shown as current, active=" + at.slice(0, 30));
  });

  await test("Y2 garbled finals do not stall the flow — it advances to the cap and holds", () => {
    const { CT, document, dt } = flowSetup();
    /* Garbled finals (words that match no verse) every 2 s, while
       the clock runs — the Dec 28 video had garbled late words too. */
    for (let t = 6000; t <= 10000; t += 2000) {
      feed(CT, "कलम किताब मेज़ कुर्सी", true, T0 + dt + t);
      tick(CT, T0 + dt + t);
    }
    assert(CT.flowActive === true, "garbled finals must not stop the flow");
    assert(CT.flowDisabled === false, "no disable latch");
    for (let t = 11000; t <= 45000; t += 1000) tick(CT, T0 + dt + t);
    assert(CT.flowActive === true, "flow must stay active through the garbled stretch");
    assert(CT.idx >= 11 && CT.idx <= 12, "clock must have advanced toward the cap, idx=" + CT.idx);
    assert(CT.flowLastVerified === 9, "nothing verified the cap verse, flowLastVerified=" + CT.flowLastVerified);
    void document;
  });

  await test("Y3 the flow survives a recogniser restart and a 60 s silence, then re-verifies", () => {
    const { CT, dt } = flowSetup();
    CT.teardownRecognition(); // what the ~60s onend restart does to the old recogniser
    assert(CT.flowActive === true, "flow still active after the teardown");
    assert(CT.flowPace > 0, "pace survives the restart, flowPace=" + CT.flowPace);
    for (let t = 1000; t <= 60000; t += 1000) tick(CT, T0 + dt + t);
    assert(CT.flowActive === true, "flow must stay active through the 60 s silence");
    assert(CT.idx === 12, "clock must have advanced to the 3-ahead cap in 60 s, idx=" + CT.idx);
    assert(CT.flowLastVerified === 9, "nothing verified while silent, flowLastVerified=" + CT.flowLastVerified);
    /* A late final for the clock verse re-verifies instead of stalling. */
    feed(CT, headWords(CT, 12, 8), true, T0 + dt + 60000);
    assert(CT.flowActive === true, "re-verification must keep the flow active");
    assert(CT.idx === 12, "idx=" + CT.idx + " want 12");
    assert(CT.flowLastVerified === 12, "the late final verifies the clock verse, flowLastVerified=" + CT.flowLastVerified);
    assert(CT.flowPace > 0, "pace still measured after the restart");
  });

  await test("Y4 when the pace flow advances, the whole verse is shown as current", () => {
    const { CT, document, dt, i } = flowSetup();
    let t = 0;
    while (CT.idx === i + 1 && t <= 20000) { t += 100; tick(CT, T0 + dt + t); }
    assert(CT.idx === i + 2, "clock must have advanced to verse " + (i + 2) + ", idx=" + CT.idx);
    tick(CT, T0 + dt + t + 500); // half a second in, so words are lighting
    const a = document.querySelector(".verse.active");
    assert(a, "a verse must be marked current");
    const at = activeText(document);
    assert(at.indexOf(CT.VERSES[i + 2].awadhi.slice(0, 8)) === 0,
      "the whole new verse must be the current one, active=" + at.slice(0, 30));
    const lit = litCounts(document);
    assert(lit.tent > 0, "words inside the current verse light progressively, tent=" + lit.tent);
    assert(lit.sung === 0, "the new verse is tentative, not confirmed — sung=" + lit.sung);
    assert(CT.chantLiveTentative === true, "the clock advance is tentative");
  });

  await test("Z1 after a lock, a 1–2 word match to the next verse in the window advances the flow", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(CT.localWindow === true, "the lock engages the local window");
    /* One word unique to the next verse follows tentatively (interim). */
    feed(CT, uniqueWordNear(CT, 59, 58, 62), false, T0 + 500);
    assert(CT.idx === 59, "1-word interim must tentatively follow to idx 59, idx=" + CT.idx);
    assert(CT.chantLiveTentative === true, "the move must be tentative");
    /* Two words lock it on a final — inside the window 2 words confirm. */
    feed(CT, firstContentWords(CT, 59, 2), true, T0 + 1000);
    assert(CT.idx === 59, "must stay on 59, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "2 anchored words must confirm words on a final");
    assert(CT.localWindow === true, "the lock keeps the local window engaged");
    assert(CT.localFails === 0, "a local hit resets the failure count");
  });

  await test("Z2 a same-word match to a far-away verse does NOT pull the flow away", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(CT.localWindow === true, "the lock engages the local window");
    /* 8 words from a verse 40 verses away, as one final: the
       whole-book search is off, so the page must stay in the window. */
    feed(CT, headWords(CT, 98, 8), true, T0 + 500);
    assert(CT.currentKand === 4, "must stay in Sundarkand, kand=" + CT.currentKand);
    assert(CT.idx !== 98, "must not jump to verse 98, idx=" + CT.idx);
    assert(CT.idx <= 62, "must stay inside the locked window (58–62), idx=" + CT.idx);
    assert(CT.localWindow === true, "one far match must not re-open the whole-book search");
  });

  await test("Z3 a sustained local failure re-opens the whole-book search", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(CT.localWindow === true, "the lock engages the local window");
    feed(CT, headWords(CT, 98, 8), true, T0 + 4000);
    assert(CT.idx === 58, "1st far feed must not move, idx=" + CT.idx);
    feed(CT, headWords(CT, 98, 8), true, T0 + 8000);
    assert(CT.idx === 58, "2nd far feed must not move, idx=" + CT.idx);
    feed(CT, headWords(CT, 98, 8), true, T0 + 12000);
    assert(CT.idx === 58, "3rd far feed must not move, idx=" + CT.idx);
    assert(CT.localFails === 3, "3 consecutive finals with no local match, localFails=" + CT.localFails);
    feed(CT, headWords(CT, 98, 8), true, T0 + 16000);
    assert(CT.idx === 98, "after the sustained failure the global scan must find verse 98, idx=" + CT.idx);
    assert(CT.localWindow === true, "the new lock re-engages the local window there");
    assert(CT.localFails === 0, "the lock resets the failure count");
  });

  console.log("== Dec 24 live-audio fixes (Sandeep's sample test) ==");
  /* The Dec 24 sample: 94 s of Sundarkand chanting, SK-098 (2nd half)
     to SK-105, transcribed locally with faster-whisper (fixture
     scripts/chant-sample-dec24.json, true verse per segment mapped
     from the verse texts). The lab replays it exactly as the
     recogniser would deliver it (interims + finals), driving
     matchHeard + flowNoteFinal the way onresult does. */
  const SAMPLE = JSON.parse(fs.readFileSync(path.join(__dirname, "chant-sample-dec24.json"), "utf8"));
  function capBuf(str, maxW) {
    const w = (str || "").trim().split(/\s+/).filter(Boolean);
    return w.length > maxW ? w.slice(-maxW).join(" ") : w.join(" ");
  }
  /* Feed one sample segment (interims + final) exactly like onresult:
     the app's own chantFinal IS the buffer. Interims are matched as
     the buffer + the growing prefix (never written back); a final
     appends its words to the buffer (22-word cap), is written back
     to chantFinal, and then matchHeard runs on it. A lock inside
     matchHeard consumes the buffer down to its tail, so the next
     segment starts from that tail — this is the behaviour the Dec 24
     lag fix relies on, and a helper that kept its own buffer (as the
     first version of this function did) would never exercise it. */
  function feedSampleSegment(CT, seg) {
    const words = seg.words;
    const startMs = T0 + Math.round(seg.start * 1000);
    const endMs = T0 + Math.round(seg.end * 1000);
    const buf0 = CT.chantFinal || "";
    for (let k = 2; k <= words.length; k += 2) {
      CT.flowSetTime(startMs);
      CT.matchHeard(capBuf((buf0 ? buf0 + " " : "") + words.slice(0, k).join(" "), 22), false);
    }
    const buf = capBuf((buf0 ? buf0 + " " : "") + words.join(" "), 22);
    CT.chantFinal = buf;
    CT.flowSetTime(endMs);
    CT.flowNoteFinal(words.length, endMs); // the new final's own words, like onresult
    CT.matchHeard(buf, true);
  }

  await test("L1 Dec 24 sample: page stays within 1 verse and catches up within 8 s", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    let curTrue = SAMPLE.segments[0].trueIdx;
    let trueChangeAt = SAMPLE.segments[0].start;
    for (const seg of SAMPLE.segments) {
      feedSampleSegment(CT, seg);
      if (seg.trueIdx === null) continue; // refrain: stopwords only, no verse to check
      if (seg.trueIdx !== curTrue) { curTrue = seg.trueIdx; trueChangeAt = seg.start; }
      const lag = Math.abs(CT.idx - seg.trueIdx);
      assert(lag <= 1, "seg @" + seg.start + "s: idx=" + CT.idx + " true=" + seg.trueIdx + " (lag " + lag + ")");
      if (seg.end - trueChangeAt >= 8) {
        assert(CT.idx === seg.trueIdx,
          "seg @" + seg.start + "s: 8 s after the chant moved to " + seg.trueIdx + ", app still on " + CT.idx +
          " (old code sat on SK-099 until 21.2 s although the chant reached SK-100 at 11.7 s)");
      }
    }
    assert(CT.idx === 104, "final idx=" + CT.idx + " want 104 (SK-105)");
  });

  await test("L2 Dec 24 sample: measured pace is the true delivery rate (~1.4 wps)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    for (const seg of SAMPLE.segments) feedSampleSegment(CT, seg);
    // 134 Whisper words over 94.6 s = ~1.4 wps. The old estimator read
    // 3.3-4.97 wps for this chant (full verse word count / lock interval).
    assert(CT.flowPace > 0.9 && CT.flowPace < 1.9,
      "flowPace=" + CT.flowPace.toFixed(2) + " want ~1.4 (within 30%)");
  });

  await test("P1 pace comes from the finals' words, not the locks", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 8, T0);
    // Two finals of 6 words, 3 s apart: 6 words / 3 s = 2 wps. The
    // locks land at the same times, but the verses have 14-19 words,
    // so the old verse-count / lock-interval estimate would read 5+.
    CT.flowNoteFinal(6, T0);
    CT.flowNoteFinal(6, T0 + 3000);
    approx(CT.flowPace, 2, 0.05, "pace from finals");
    // One sample alone cannot set a pace.
    const CT2 = newPage().CT;
    chantAt(CT2, 4, CT2.VERSES, 8, T0);
    CT2.flowNoteFinal(6, T0);
    assert(CT2.flowPace === 0, "one final must not set a pace");
  });

  await test("S1 stuck at Sundar idx 342 (Doha 60) relocates to the chant", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 342, T0);
    let leftAt = -1;
    for (const seg of SAMPLE.segments.slice(0, 6)) {
      feedSampleSegment(CT, seg);
      if (CT.idx !== 342 && leftAt < 0) leftAt = seg.start;
    }
    // Old code never left 342 in all 94 s — two pins, not one: the
    // scan's floor was the anchor (342, set on entering Chant Along),
    // so it could not even see SK-098, and the forward-only rule
    // would have thrown a behind-position match away anyway.
    // Screen-first (Dec 28): the jump now waits for the screen area
    // to fail 3 finals in a row, so it leaves on the 3rd segment
    // (start 8.12 s) — still within the first 3 finals, which is
    // what this test is really asserting.
    assert(leftAt >= 0 && leftAt <= 12, "must leave idx 342 within the first 3 finals, left at " + leftAt + "s");
    assert(Math.abs(CT.idx - 99) <= 1, "after 6 segments idx=" + CT.idx + " want 99 +/- 1 (SK-100)");
  });

  await test("S2 Bal Kand Doha 60 does not pin on a Sundarkand chant", () => {
    const { CT } = newPage();
    chantAt(CT, 0, BAL, 379, T0);
    // Finals only (the Bal global scan is slow in jsdom): 3 finals.
    // Buffer via the app's own chantFinal, like onresult.
    for (const seg of SAMPLE.segments.slice(0, 3)) {
      CT.chantFinal = capBuf(((CT.chantFinal || "") ? CT.chantFinal + " " : "") + seg.words.join(" "), 22);
      const endMs = T0 + Math.round(seg.end * 1000);
      CT.flowSetTime(endMs);
      CT.flowNoteFinal(seg.words.length, endMs);
      CT.matchHeard(CT.chantFinal, true);
    }
    assert(CT.idx !== 379, "must leave Bal idx 379 within 3 finals, idx=" + CT.idx);
  });

  await test("N1 no-match hint after ~8 s of heard but unmatched words", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 50, T0);
    const line = () => document.querySelector("#chantLineText").textContent;
    // Words that match no Sundar verse, as finals every 2 s.
    for (let t = 0; t <= 6000; t += 2000) {
      feed(CT, "कलम किताब मेज़ कुर्सी", true, T0 + t);
    }
    assert(!/can't match/.test(line()), "no hint before 8 s: " + line());
    feed(CT, "कलम किताब मेज़ कुर्सी", true, T0 + 9000);
    assert(/can't match/.test(line()), "hint must show after 8 s: " + line());
    assert(/right Kand/.test(line()), "hint must mention the Kand: " + line());
    // A lock clears it.
    feed(CT, headWords(CT, 50, 8), true, T0 + 10000);
    assert(CT.idx === 50, "lock lands on 50, idx=" + CT.idx);
    assert(/following you/.test(line()), "hint cleared by the lock: " + line());
  });

  console.log("== Can't-hear warnings (Dec 24, silent-loop fix) ==");

  /* A fake SpeechRecognition: the app only needs a constructor, a
     start()/stop() pair, and plain handler properties it assigns. */
  class FakeSR {
    constructor() { this.started = false; this.stopped = false; }
    start() { this.started = true; }
    stop() { this.stopped = true; }
  }
  const lineOf = (document) => document.querySelector("#chantLineText").textContent;
  /* Put the page in Chant Along at verseIdx and start the (fake)
     recogniser fresh, like tapping the mic. Returns the instance. */
  function startListening(CT, verseIdx, kandIdx) {
    chantAt(CT, kandIdx || 4, kandIdx === 0 ? BAL : CT.VERSES, verseIdx, T0);
    CT.startRecognition(FakeSR, true);
    return CT.recognition;
  }
  function noSpeech(CT, n) {
    for (let i = 0; i < n; i++) CT.recognition.onerror({ error: "no-speech" });
  }
  function fakeResult(text, isFinal) {
    const r = { isFinal: !!isFinal };
    r[0] = { transcript: text };
    return { resultIndex: 0, results: [r] };
  }

  await test("W1 three consecutive no-speech errors show the can't-hear message", () => {
    const { CT, document } = newPage();
    const rec = startListening(CT, 342);
    noSpeech(CT, 2);
    assert(!/can't hear/.test(lineOf(document)), "no warning after 2 no-speech: " + lineOf(document));
    noSpeech(CT, 1);
    assert(CT.chantNoSpeechCount === 3, "count=" + CT.chantNoSpeechCount + " want 3");
    assert(CT.chantNoSpeechShown, "can't-hear flag must be up");
    assert(/can't hear any speech/.test(lineOf(document)), "warning must show: " + lineOf(document));
    assert(/another phone or speaker/.test(lineOf(document)), "warning must say how to fix it: " + lineOf(document));
    CT.stopChant(true);
  });

  await test("W2 the can't-hear warning survives a recogniser restart", () => {
    const { CT, document } = newPage();
    const rec1 = startListening(CT, 342);
    noSpeech(CT, 3);
    assert(/can't hear any speech/.test(lineOf(document)), "warning must be up before restart");
    CT.recognition.onend(); /* the silent loop's restart */
    assert(CT.recognition !== rec1, "restart must create a new recogniser instance");
    assert(CT.chantListening, "still listening after restart");
    assert(/can't hear any speech/.test(lineOf(document)), "restart must not overwrite the warning with Listening…: " + lineOf(document));
    CT.stopChant(true);
  });

  await test("W3 last-verse start shows the tap-to-start hint, not 'chant from Doha 60'", () => {
    const { CT, document } = newPage();
    startListening(CT, 342);
    assert(/tap the verse you're chanting/.test(lineOf(document)), "hint must say to tap the verse: " + lineOf(document));
    assert(!/chant from Doha 60/.test(lineOf(document)), "must not say 'chant from Doha 60': " + lineOf(document));
    CT.stopChant(true);
  });

  await test("W4 a real result after the warning clears it and matching proceeds", () => {
    const { CT, document } = newPage();
    startListening(CT, 97);
    noSpeech(CT, 3);
    assert(/can't hear any speech/.test(lineOf(document)), "warning must be up before the result");
    CT.recognition.onresult(fakeResult(headWords(CT, 98, 8), true));
    assert(!CT.chantNoSpeechShown, "warning flag must clear on a result");
    assert(CT.idx === 98, "result must land on SK-099, idx=" + CT.idx);
    assert(/following you/.test(lineOf(document)), "line must return to the match: " + lineOf(document));
    CT.stopChant(true);
  });

  await test("W5 a 20 s dry stretch escalates without 3 no-speech errors", () => {
    const { CT, document } = newPage();
    startListening(CT, 342);
    noSpeech(CT, 1);
    assert(!/can't hear/.test(lineOf(document)), "no warning after 1 no-speech at T0");
    CT.flowSetTime(T0 + 21000); /* the fake clock jumps 21 s ahead */
    noSpeech(CT, 1);
    assert(CT.chantNoSpeechCount === 2, "count=" + CT.chantNoSpeechCount + " want 2");
    assert(/can't hear any speech/.test(lineOf(document)), "20 s dry must escalate: " + lineOf(document));
    CT.stopChant(true);
  });

  await test("W6 flat mic levels show can't-hear within 2 s of starting", async () => {
    const { CT, document } = newPage();
    CT.chantMicLevelTest = () => 0; /* injected silence: the cancelled-speaker case */
    startListening(CT, 342);
    assert(CT.chantMicLevelActive, "level check must be running");
    /* Dec 24 simplify: 2100 ms was too tight — the lab's jsdom timers
       run ~500 ms late under suite load (measured verdict ~2.3 s),
       so the assertion fired before the check's verdict. The product
       rule is unchanged: flat mic for ~1.5 s warns within ~2 s in
       production. 2800 ms only gives the lab room for its own slop. */
    await sleep(2800); /* 200 ms ticks; verdict at ~1.5 s of flat levels */
    assert(/can't hear any speech/.test(lineOf(document)), "flat levels must warn within 2 s: " + lineOf(document));
    assert(!CT.chantMicLevelActive, "level check must stop after its verdict");
    CT.stopChant(true);
  });

  await test("W7 healthy mic levels show no warning and stop the check", async () => {
    const { CT, document } = newPage();
    CT.chantMicLevelTest = () => 25; /* injected healthy speech level */
    startListening(CT, 342);
    await sleep(600); /* first tick (~200 ms) already sees a healthy level */
    assert(!/can't hear/.test(lineOf(document)), "healthy levels must not warn: " + lineOf(document));
    assert(/Listening/.test(lineOf(document)), "normal listening line must stand: " + lineOf(document));
    assert(!CT.chantMicLevelActive, "level check must stop once levels are healthy");
    CT.stopChant(true);
  });

  await test("W8 the 8 s no-result warning survives a recogniser restart", () => {
    const { CT, document } = newPage();
    startListening(CT, 342);
    CT.chantWatchdogFired(); /* the lab hook fires the 8 s callback at once */
    assert(CT.chantNoResultShown, "no-result flag must be up");
    assert(/no words heard yet/.test(lineOf(document)), "watchdog message must show: " + lineOf(document));
    CT.recognition.onend(); /* restart */
    assert(/no words heard yet/.test(lineOf(document)), "restart must not overwrite the watchdog message: " + lineOf(document));
    CT.stopChant(true);
  });

  console.log("== Simplify pass (Dec 24): Chant Along default, top-row live controls, 2-word follow ==");

  await test("D1 app opens in Chant Along, mic ready, not auto-started", async () => {
    const { CT, document } = newPage();
    /* The default-load timer fires at 60 ms; jsdom timers run late
       under suite load, so poll rather than sleeping once. */
    let ok = false;
    for (let i = 0; i < 40; i++) {
      await sleep(50);
      if (document.body.classList.contains("chanting")) { ok = true; break; }
    }
    assert(ok, "body must gain .chanting on load");
    assert(CT.chantMode, "chantMode must be true on load");
    assert(document.getElementById("modeChantBtn").classList.contains("active"), "Chant Along tab must be active");
    assert(!document.getElementById("modeListenBtn").classList.contains("active"), "Listen tab must not be active");
    assert(!CT.chantListening, "mic must NOT auto-start (iOS needs a tap)");
    assert(/Tap mic to chant/.test(lineOf(document)), "mic-ready hint must show: " + lineOf(document));
  });

  await test("D2 Share/Copy live controls are in the top row, absent from the chant bar", () => {
    const { document } = newPage();
    assert(document.getElementById("liveRow") === null, "the old #liveRow must be gone");
    assert(document.querySelector(".control-bar #liveTop"), "liveTop must sit in the control-bar");
    assert(document.querySelector(".control-bar #liveShareBtn"), "Share live must be in the top row");
    assert(document.querySelector(".control-bar #liveCopyBtn"), "Copy must be in the top row");
    assert(!document.querySelector(".player #liveShareBtn"), "Share live must not be in the player");
    assert(!document.querySelector(".player #liveCopyBtn"), "Copy must not be in the player");
    assert(!document.querySelector(".player #liveStopBtn"), "Stop must not be in the player");
    assert(!document.querySelector(".player #liveLeaveBtn"), "Leave must not be in the player");
  });

  await test("D3 screenshot heard line locks and lights (Dec 24, 7:47 PM)", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 103, T0);
    const heard = "भी देख रही रखा है भाई चेहरा भैया सुख है";
    feed(CT, heard, false, T0 + 500);
    assert(CT.idx === 103, "interim must stay on SK-104, idx=" + CT.idx);
    const litI = litCounts(document);
    assert(litI.sung + litI.tent > 0, "interim must light words, lit=" + JSON.stringify(litI));
    assert(CT.chantWordTentative > 0, "tentative count must be > 0");
    feed(CT, heard, true, T0 + 1500);
    assert(CT.idx === 103, "final must stay on SK-104, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "final must lock words, confirmed=" + CT.chantWordConfirmed);
    const litF = litCounts(document);
    assert(litF.sung > 0, "final must light words solid, lit=" + JSON.stringify(litF));
    assert(CT.chantFinal && CT.chantFinal.length > 0, "buffer must not be wiped by the final");
  });

  await test("D4 sparse boundary pair bridges to the next verse (tentative only)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 102, T0);
    /* बिपिन is SK-104's tail, सुख is SK-105's head — neither verse
       alone scores 2, so only the cross-verse bridge can move. */
    feed(CT, "बिपिन सुख", false, T0 + 500);
    assert(CT.idx === 104, "interim must bridge to SK-105, idx=" + CT.idx);
    assert(CT.chantLiveTentative, "bridge move must be tentative");
    feed(CT, "बिपिन सुख", true, T0 + 1500);
    assert(CT.idx === 104, "final alone must not move off the tentative verse, idx=" + CT.idx);
    assert(CT.chantLiveTentative, "a 2-word final alone must not lock");
  });

  await test("D5 tentative advance holds across garbled no-match results", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 102, T0);
    feed(CT, "बिपिन सुख", false, T0 + 500);
    assert(CT.idx === 104 && CT.chantLiveTentative, "bridge must advance tentatively first");
    /* Garbled fragments that match nothing: the page must hold the
       tentative verse, not drop it. */
    feed(CT, "चेहरा भैया", false, T0 + 1000);
    feed(CT, "चेहरा भैया", true, T0 + 1500);
    assert(CT.idx === 104, "garbled results must not lose the tentative verse, idx=" + CT.idx);
    assert(CT.chantLiveTentative, "position must stay tentative until real words confirm it");
    feed(CT, headWords(CT, 104, 8), true, T0 + 2500);
    assert(CT.idx === 104, "real SK-105 words must confirm the bridge, idx=" + CT.idx);
    assert(!CT.chantLiveTentative, "must lock once the words arrive");
    assert(CT.chantWordConfirmed > 0, "must light words on the lock");
  });

  await test("D6 chant bar is simplified: no time row in Chant Along, verse chip truncates", () => {
    const { CT, document } = newPage();
    const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent).join("\n");
    assert(css.indexOf("body.chanting .time-row{display:none}") >= 0,
      "stylesheet must hide the Listen seek row in Chant Along");
    assert(css.indexOf("#chantVerse") >= 0 && css.indexOf("text-overflow:ellipsis") >= 0,
      "verse chip must truncate with an ellipsis instead of overflowing into the mic");
    chantAt(CT, 4, CT.VERSES, 103, T0);
    CT.setMode("chant"); /* chantAt sets the flag; only setMode toggles the body class */
    assert(document.body.classList.contains("chanting"), "body must carry .chanting in Chant Along");
    assert(document.querySelector("#chantDetail #chantHeard"), "Heard line must be in the chant bar");
    assert(document.querySelector("#micBtn"), "mic must be in the chant bar");
    assert(document.getElementById("liveRow") === null, "no live row may exist in the chant bar");
  });

  await test("D7 live top controls show while hosting, Leave while viewing", async () => {
    const { CT, document } = newPage();
    startListening(CT, 103);
    const code = CT.liveStartHost();
    assert(code && code.length === 6, "host code must be issued, got " + code);
    const top = document.getElementById("liveTop");
    assert(top && !top.hidden, "top live row must show while hosting");
    assert(!document.getElementById("liveTopHost").hidden, "host wrap (Copy/Stop) must show");
    assert(document.querySelector(".control-bar #liveCopyBtn"), "Copy must be in the top row while hosting");
    assert(/Sharing live/.test(lineOf(document)), "chant line must say Sharing live");
    CT.liveStopHost();
    CT.stopChant(true);
    /* Viewer side: Leave sits in the top row too. */
    const p2 = newPage();
    p2.CT.liveViewer = true;
    p2.CT.paintLiveRow();
    assert(!p2.document.getElementById("liveTopViewer").hidden, "viewer wrap (Leave) must show");
    assert(p2.document.querySelector(".control-bar #liveLeaveBtn"), "Leave must be in the top row while viewing");
  });

  console.log("== Viewer trap (Dec 24): a dead live session must never block Chant Along ==");

  await test("V1 missing live session auto-leaves and does not block chant", () => {
    const { CT, document } = newPage();
    /* Sandeep's 10:20 PM screenshot: viewer of the dead Dec 23 demo
       session, toast blocking chant, no Leave reachable. */
    CT.liveViewer = true;
    CT.chantMode = false;
    document.body.classList.add("live-viewer");
    CT.liveViewerMissing();
    assert(!CT.liveViewer, "liveViewer must clear on missing");
    assert(!document.body.classList.contains("live-viewer"), "live-viewer class must go");
    assert(CT.chantMode, "must land back in Chant Along, not stay in Listen");
    assert(document.body.classList.contains("chanting"), "body must carry .chanting after auto-leave");
    assert(/stale/.test(lineOf(document)), "chant line must say the link is stale: " + lineOf(document));
    CT.setMode("chant"); /* must not toast-block any more */
    assert(CT.chantMode, "switching to chant must work after auto-leave");
  });

  await test("V2 ended live session auto-leaves and does not block chant", () => {
    const { CT, document } = newPage();
    CT.liveViewer = true;
    CT.chantMode = false;
    document.body.classList.add("live-viewer");
    CT.liveViewerEnded();
    assert(!CT.liveViewer, "liveViewer must clear on ended");
    assert(CT.chantMode, "must land back in Chant Along when the host stops");
    assert(/host stopped sharing/.test(lineOf(document)), "chant line must say the host stopped: " + lineOf(document));
  });

  await test("V3 stale ?live= link on fresh load ends in Chant Along", async () => {
    const { CT, document } = newPage({
      url: "https://akhand-ramayan.pages.dev/?live=RAMAYN",
      liveApi: () => ({ ok: true, missing: true, ended: false, live: false, viewers: 0, kand: null, idx: null, type: "", updatedAt: null }),
    });
    /* The load timer fires liveStartViewer at 60 ms; the pre-flight
       fetch answers missing, so the app must never become a viewer
       and must land in Chant Along. Poll like D1 — jsdom timers run
       late under suite load. */
    let ok = false;
    for (let i = 0; i < 40; i++) {
      await sleep(50);
      if (CT.chantMode && !CT.liveViewer) { ok = true; break; }
    }
    assert(ok, "fresh load with a dead ?live= code must end in Chant Along, chantMode=" + CT.chantMode + " liveViewer=" + CT.liveViewer);
    assert(document.body.classList.contains("chanting"), "body must carry .chanting");
    assert(/stale/.test(lineOf(document)), "chant line must say the link is stale: " + lineOf(document));
  });

  await test("V4 Leave is visible in Listen mode while viewing, and leaving returns to Chant Along", () => {
    const { CT, document } = newPage();
    CT.liveViewer = true;
    CT.chantMode = false; /* Listen mode — where Sandeep was stuck */
    CT.paintLiveRow();
    const top = document.getElementById("liveTop");
    assert(top && !top.hidden, "top live row must show in Listen mode while viewing");
    assert(!document.getElementById("liveTopViewer").hidden, "viewer wrap (Leave) must show in Listen mode");
    assert(document.querySelector(".control-bar #liveLeaveBtn"), "Leave must be in the top row in Listen mode");
    document.getElementById("liveLeaveBtn").click();
    assert(!CT.liveViewer, "Leave must clear the viewer");
    assert(CT.chantMode, "leaving must return to Chant Along, not strand you in Listen");
  });

  await test("V5 a live ?live= session still joins as a viewer", async () => {
    const { CT, document } = newPage({
      url: "https://akhand-ramayan.pages.dev/?live=ABCDEF",
      liveApi: () => ({ ok: true, missing: false, ended: false, live: true, viewers: 0, kand: 4, idx: 10, type: "Doha 2", updatedAt: Date.now() }),
    });
    /* The pre-flight must not break real joins: a live session
       still becomes a viewer and follows the host's verse. */
    let ok = false;
    for (let i = 0; i < 40; i++) {
      await sleep(50);
      if (CT.liveViewer) { ok = true; break; }
    }
    assert(ok, "a live ?live= session must still join as a viewer");
    assert(!CT.chantMode, "a live viewer must not be forced into Chant Along");
    assert(CT.idx === 10, "viewer must follow the host's verse, idx=" + CT.idx);
    assert(/Following live/.test(lineOf(document)), "chant line must say Following live: " + lineOf(document));
  });

  console.log("== Cache freshness (Dec 24): refresh must fetch fresh ==");
  const SW_SRC = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  const HEADERS_SRC = fs.readFileSync(path.join(DIR, "_headers"), "utf8");

  await test("C1 _headers: no-cache for /, /index.html, /sw.js — and nothing else", () => {
    const blocks = HEADERS_SRC.split(/\n\s*\n/).map((b) => b.trim()).filter((b) => b && !b.startsWith("#"));
    const rules = {};
    for (const b of blocks) {
      const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
      for (const l of lines.slice(1)) {
        const m = /^([^:]+):\s*(.+)$/.exec(l);
        assert(m, "bad header line in _headers: " + l);
        (rules[lines[0]] = rules[lines[0]] || {})[m[1]] = m[2];
      }
    }
    for (const u of ["/", "/index.html", "/sw.js"]) {
      assert(rules[u] && rules[u]["Cache-Control"] === "no-cache",
        u + " must have exactly 'Cache-Control: no-cache', got: " + JSON.stringify(rules[u]));
    }
    const cacheUrls = Object.keys(rules).filter((u) => rules[u]["Cache-Control"]);
    assert(cacheUrls.length === 3, "Cache-Control must be set on exactly 3 shell paths, got: " + cacheUrls.join(", "));
  });

  await test("C2 sw.js says shell-v5 and precaches no app shell", () => {
    assert(/SHELL_CACHE = "ramcharitmanas-shell-v5"/.test(SW_SRC), "SHELL_CACHE must be v5");
    const assets = /const SHELL_ASSETS = \[([\s\S]*?)\];/.exec(SW_SRC);
    assert(assets, "SHELL_ASSETS block not found");
    assert(!/"\.\/"/.test(assets[1]) && !/"\.\/index\.html"/.test(assets[1]),
      "SHELL_ASSETS must not list ./ or ./index.html");
  });

  await test("C3 nav branch fetches fresh with cache:no-store before any cache read", () => {
    const navIdx = SW_SRC.indexOf('req.mode === "navigate"');
    assert(navIdx >= 0, "navigate branch not found in sw.js");
    const nav = SW_SRC.slice(navIdx, navIdx + 2000);
    const fetchAt = nav.indexOf('new Request(req, { cache: "no-store" })');
    assert(fetchAt >= 0, "nav fetch must use cache:\"no-store\"");
    const matchAt = nav.indexOf("c.match(");
    assert(matchAt > fetchAt, "cache must only be read after the network fetch, as a fallback");
  });

  await test("C4 nav branch still stores the fresh copy (offline fallback stays available)", () => {
    const navIdx = SW_SRC.indexOf('req.mode === "navigate"');
    const nav = SW_SRC.slice(navIdx, navIdx + 2000);
    assert(/c\.put\(req, copy\)/.test(nav), "nav must write the fresh response into the cache for offline fallback");
  });

  await test("C5 node sw-check passes (behavioural: install, nav fresh, nav fallback, _headers)", () => {
    const { execFileSync } = require("child_process");
    const out = execFileSync("node", [path.join(DIR, "scripts", "sw-check.js")], { encoding: "utf8" });
    assert(/8\/8 passed/.test(out), "sw-check.js must pass 8/8, got: " + out.trim().split("\n").pop());
  });

  console.log("== Cross-Kand matching (Dec 26): the matcher only searched the Kand on screen ==");
  /* Sandeep's live case, Dec 26: parked in Sundarkand Chaupai 59,
     he chanted Kishkindha Chaupai 1 ("को तुम्ह स्यामल गौर सरीरा…")
     — the Heard bar showed the words, but nothing matched, because
     every search only ever looked inside Sundarkand. The fix scans
     the other loaded Kands (via the precomputed word index) when the
     local search finds nothing strong, and jumps on a 4-word run.
     Feed a verse the way the recogniser delivers it: growing
     interims, then the final — never one batched final (a single
     clean full-verse final can fuzzy-3-run in the wrong Kand first;
     in production the interims arrive first and the cross jump fires
     on one of them — see X1). */
  function feedGrowing(CT, text, baseMs, stepMs) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const buf0 = CT.chantFinal || "";
    for (let k = 2; k <= words.length; k += 2) {
      CT.flowSetTime(baseMs);
      CT.matchHeard(capBuf((buf0 ? buf0 + " " : "") + words.slice(0, k).join(" "), 22), false);
    }
    const buf = capBuf((buf0 ? buf0 + " " : "") + words.join(" "), 22);
    CT.chantFinal = buf;
    CT.flowSetTime(baseMs + stepMs);
    CT.flowNoteFinal(words.length, baseMs + stepMs);
    CT.matchHeard(buf, true);
  }

  await test("X0 preload warms all 7 Kands in the background", async () => {
    const { CT } = newPage();
    assert(CT.kandIndexed(4), "Sundarkand must be indexed at startup");
    assert(!CT.kandIndexed(3), "Kishkindha must not be indexed before preload");
    await CT.preloadAllKands();
    for (let k = 0; k < 7; k++) assert(CT.kandIndexed(k), "Kand " + k + " must be indexed after preload");
    const x = CT.crossKandBest(CT.normWords(KISH[7].awadhi), 4);
    assert(x.kand === 3 && x.best === 7 && x.run >= 4,
      "cross scan must find KK-008 after preload, got " + JSON.stringify(x));
  });

  await test("X1 chanting Kishkindha Chaupai 1 from Sundarkand Chaupai 59 jumps to Kishkindha", async () => {
    const { CT, document } = newPage();
    await CT.cacheKand(3); // warm Kishkindha quietly (disk fetch) — the preload path, no Kand switch, so CT.VERSES stays Sundarkand
    assert(CT.kandIndexed(3), "Kishkindha index must be built after cacheKand");
    chantAt(CT, 4, CT.VERSES, 58, T0); // parked at Sundarkand Chaupai 59, Sandeep's live case
    /* Screen-first (Dec 28, video 2): a cross-Kand jump needs the
       screen area to fail first. The first two finals must NOT jump;
       the 3rd consecutive final with no screen-area match opens the
       cross-Kand scan and the jump fires on it. */
    const kk = KISH[7].awadhi;
    feed(CT, kk, true, T0 + 500);
    assert(CT.currentKand === 4, "1st cross-Kand feed must not jump, kand=" + CT.currentKand);
    assert(CT.screenFails === 1, "1st failing final, screenFails=" + CT.screenFails);
    feed(CT, kk, true, T0 + 1000);
    assert(CT.currentKand === 4, "2nd cross-Kand feed must not jump, kand=" + CT.currentKand);
    assert(CT.screenFails === 2, "2nd failing final, screenFails=" + CT.screenFails);
    const t0 = Date.now();
    feed(CT, kk, true, T0 + 1500);
    console.log("    (X1 cross-Kand jump took " + (Date.now() - t0) + " ms in the lab)");
    assert(CT.currentKand === 3, "after 3 failing finals the jump must fire, kand=" + CT.currentKand);
    assert(CT.idx === 7, "must land on Kishkindha Chaupai 1 (idx 7), idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "words must light on the lock");
    assert(/following you/.test(lineOf(document)), "chant line must say following you: " + lineOf(document));
  });

  await test("X2 chanting Sundarkand words from Kishkindha jumps back", async () => {
    const { CT, document } = newPage();
    const sk99 = headWords(CT, 98, 8); // Sundarkand words, captured before switching Kands
    chantAt(CT, 3, KISH, 7, T0); // parked on Kishkindha Chaupai 1
    /* Screen-first (Dec 28): the first two finals must NOT jump back;
       the 3rd consecutive final with no screen-area match jumps. */
    feed(CT, sk99, true, T0 + 500);
    assert(CT.currentKand === 3, "1st feed must not jump back, kand=" + CT.currentKand);
    feed(CT, sk99, true, T0 + 1000);
    assert(CT.currentKand === 3, "2nd feed must not jump back, kand=" + CT.currentKand);
    feed(CT, sk99, true, T0 + 1500);
    assert(CT.currentKand === 4, "after 3 failing finals the jump back must fire, kand=" + CT.currentKand);
    assert(CT.idx === 98, "must land on SK-099, idx=" + CT.idx);
    assert(/following you/.test(lineOf(document)), "chant line must say following you: " + lineOf(document));
  });

  await test("X3 a 2-word garbled guess must NOT jump Kands (and neither does a 3-word run)", async () => {
    const { CT } = newPage();
    await CT.cacheKand(3); // warm Kishkindha quietly — no Kand switch, so CT.VERSES stays Sundarkand
    chantAt(CT, 4, CT.VERSES, 58, T0);
    feed(CT, "स्यामल गौर", false, T0 + 500); // 2-word interim
    assert(CT.currentKand === 4, "2-word interim must not jump Kands, kand=" + CT.currentKand);
    feed(CT, "स्यामल गौर", true, T0 + 1000); // 2-word final
    assert(CT.currentKand === 4, "2-word final must not jump Kands, kand=" + CT.currentKand);
    feed(CT, "स्यामल गौर सरीरा", true, T0 + 1500); // 3-word final — still below the certain tier
    assert(CT.currentKand === 4, "3-word run must not jump Kands either, kand=" + CT.currentKand);
  });

  await test("X4 cross-Kand lock engages the pace flow on the new Kand", async () => {
    const { CT, document } = newPage();
    await CT.cacheKand(3); // warm Kishkindha quietly — no Kand switch, so CT.VERSES stays Sundarkand
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0); // lock SK-059: flowLocks=1, flow not active yet
    assert(CT.flowLocks === 1, "one lock so far, flowLocks=" + CT.flowLocks);
    assert(CT.flowActive === false, "flow must not start after 1 lock");
    assert(CT.localWindow === true, "the lock engages the local window");
    // Cross-Kand jump + lock on Kishkindha Chaupai 1 (head-8 as one
    // final: lab probe — max local Sundarkand run on it is 2, so the
    // cross scan fires and KK-008 scores 8). Dec 28 local-window
    // rule: after a lock the whole-book search is off, so one
    // cross-Kand feed must NOT jump — the window only re-opens
    // after a sustained local failure (3 finals with no local match).
    const kk7head = CT.normWords(KISH[7].awadhi).slice(0, 8).join(" ");
    feed(CT, kk7head, true, T0 + 4000);
    assert(CT.currentKand === 4, "1st cross-Kand feed must not jump while the local window holds, kand=" + CT.currentKand);
    assert(CT.idx === 58, "still on SK-059 after the 1st feed, idx=" + CT.idx);
    feed(CT, kk7head, true, T0 + 8000);
    assert(CT.currentKand === 4, "2nd cross-Kand feed must not jump either, kand=" + CT.currentKand);
    feed(CT, kk7head, true, T0 + 12000);
    assert(CT.currentKand === 4, "3rd cross-Kand feed must not jump either, kand=" + CT.currentKand);
    assert(CT.localFails === 3, "3 consecutive finals with no local match, localFails=" + CT.localFails);
    feed(CT, kk7head, true, T0 + 16000);
    assert(CT.currentKand === 3, "after the sustained failure the window re-opens and the jump fires, kand=" + CT.currentKand);
    assert(CT.idx === 7, "must lock KK-008, idx=" + CT.idx);
    assert(CT.flowLocks === 1, "jump lock is the first of the fresh run, flowLocks=" + CT.flowLocks);
    assert(CT.flowActive === false, "flow needs one more lock after the jump");
    assert(CT.flowPace > 0, "pace must carry across the switch, flowPace=" + CT.flowPace);
    approx(CT.flowPace, 2, 0.05, "carried pace should be ~2 wps");
    assert(CT.flowFrozen === false, "flow must not be frozen after the jump");
    // Second lock on the new Kand: the flow must engage there.
    const kk8head = CT.normWords(KISH[8].awadhi).slice(0, 8).join(" ");
    feed(CT, kk8head, true, T0 + 8000);
    assert(CT.currentKand === 3, "still on Kishkindha, kand=" + CT.currentKand);
    assert(CT.idx === 8, "must lock the next Kishkindha verse, idx=" + CT.idx);
    assert(CT.flowActive === true, "flow must be active after the second lock on the new Kand");
    assert(CT.flowPace > 0, "pace must be measured on the new Kand");
    assert(CT.flowLastVerified === 8, "flow must verify the new verse, flowLastVerified=" + CT.flowLastVerified);
    assert(CT.flowFrozen === false, "flow must not be frozen");
    tick(CT, T0 + 9000);
    const lit = litCounts(document);
    assert(lit.tent > 0, "clock must light words on the new verse, lit=" + JSON.stringify(lit));
    assert(CT.idx === 8, "clock must not move the verse yet, idx=" + CT.idx);
  });

  console.log("== Typed search, all 7 Kands (Dec 28): the jump box only searched the Kand on screen ==");
  /* Sandeep decided Dec 28 the typed search / jump box should cover
     all 7 Kands too, like chant matching since Dec 26. A number or a
     phrase must find hits in every Kand, a Kand-name prefix still
     scopes to that Kand, and tapping a cross-Kand hit jumps Kand the
     way chant matching does (applyKandData, pace carried). */
  function jumpRows(document) {
    return Array.from(document.querySelectorAll("#jumpList .saved-row"))
      .map((b) => b.querySelector("b").textContent);
  }

  await test("J1 'Doha 10' finds the verse in every Kand, not just the one on screen", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    const hits = CT.searchAllKands("10");
    const kands = [...new Set(hits.map((h) => h.kand))];
    assert(kands.length >= 5, "Doha 10 must be found in at least 5 Kands, got " + kands.join(","));
    for (const k of [0, 3, 4]) assert(kands.includes(k), "Kand " + k + " must have a Doha 10 hit");
    CT.renderJumpList("10");
    const rows = jumpRows(document);
    assert(rows.length > 0, "jump list must show rows for '10'");
    assert(rows.some((r) => r.indexOf("Bal Kand") === 0), "rows must include Bal Kand");
    assert(rows.some((r) => r.indexOf("Kishkindha Kand") === 0), "rows must include Kishkindha Kand");
  });

  await test("J2 Kishkindha words found from Sundarkand (Sandeep's live case, typed)", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    const hits = CT.searchAllKands("कठिन भूमि कोमल पद");
    assert(hits.some((h) => h.kand === 3 && h.verse === 7),
      "must find Kishkindha Chaupai 1, got " + JSON.stringify(hits.slice(0, 5)));
    CT.renderJumpList("कठिन भूमि कोमल पद");
    const rows = jumpRows(document);
    assert(rows.some((r) => r.indexOf("Kishkindha Kand · Chaupai 1") === 0),
      "row must be Kishkindha Chaupai 1, rows=" + JSON.stringify(rows));
  });

  await test("J3 a Kand name scopes the search to that Kand only", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    CT.renderJumpList("bal kand 10");
    let rows = jumpRows(document);
    assert(rows.length > 0, "Bal-scoped search must return rows");
    assert(rows.every((r) => r.indexOf("Bal Kand") === 0),
      "every row must be Bal Kand, got " + JSON.stringify(rows.slice(0, 3)));
    assert(/Search in Bal Kand only/.test(document.querySelector("#jumpScope").textContent),
      "scope must say Bal Kand only, got: " + document.querySelector("#jumpScope").textContent);
    CT.renderJumpList("kishkindha 1");
    rows = jumpRows(document);
    assert(rows.length > 0, "Kishkindha-scoped search must return rows");
    assert(rows.every((r) => r.indexOf("Kishkindha Kand") === 0),
      "every row must be Kishkindha Kand, got " + JSON.stringify(rows.slice(0, 3)));
  });

  await test("J4 tapping a cross-Kand hit jumps Kand with the pace carried", async () => {
    const { CT, document } = newPage();
    await CT.cacheKand(3); // warm Kishkindha quietly — no Kand switch, so CT.VERSES stays Sundarkand
    chantAt(CT, 4, CT.VERSES, 58, T0); // parked at Sundarkand Chaupai 59
    lockVerse(CT, 58, T0); // lock SK-059: first lock, pace not measured yet
    lockVerse(CT, 59, T0 + 4000); // lock SK-060: second final, pace measured ~2 wps
    assert(CT.flowPace > 0, "pace must be measured before the tap, flowPace=" + CT.flowPace);
    CT.renderJumpList("कठिन भूमि");
    const btns = Array.from(document.querySelectorAll("#jumpList .saved-row"));
    const kk = btns.find((b) => b.querySelector("b").textContent.indexOf("Kishkindha Kand") === 0);
    assert(kk, "jump list must offer a Kishkindha hit for 'कठिन भूमि'");
    kk.click();
    await sleep(100); // pickKand resolves (disk fetch in the lab)
    assert(CT.currentKand === 3, "tap must jump to Kishkindha, kand=" + CT.currentKand);
    assert(CT.idx === 7, "tap must land on Kishkindha Chaupai 1, idx=" + CT.idx);
    assert(CT.flowPace > 0, "pace must carry across the search jump, flowPace=" + CT.flowPace);
    approx(CT.flowPace, 2, 0.1, "carried pace should be ~2 wps");
    assert(CT.flowLocks === 0, "the jump resets the lock count for the fresh run, flowLocks=" + CT.flowLocks);
    assert(CT.flowFrozen === false, "flow must not be frozen after the jump");
  });

  await test("J5 the jump sheet says it searches all 7 Kands", async () => {
    const { CT, document } = newPage();
    CT.renderJumpList("");
    assert(document.querySelector("#jumpInput").placeholder.indexOf("Search all 7 Kands") === 0,
      "placeholder must say all 7 Kands, got: " + document.querySelector("#jumpInput").placeholder);
    const scope = document.querySelector("#jumpScope").textContent;
    assert(/Search all 7 Kands/.test(scope), "scope must say all 7 Kands, got: " + scope);
    assert(!/only/.test(scope), "unscoped scope must not say 'only', got: " + scope);
  });

  await test("J6 all-Kands text search stays cheap on a phone (one keystroke < 1 s in the lab)", async () => {
    const { CT } = newPage();
    await CT.preloadAllKands();
    const t0 = Date.now();
    const hits = CT.searchAllKands("राम");
    const ms = Date.now() - t0;
    /* Dec 28 (browse-cap fix): collection is uncapped now — the
       old 200 cap hid verses a broad query could never reach — so
       a common word returns far more than 200 hits; the sheet
       pages them 40 at a time instead. */
    assert(hits.length > 200, "common word must return uncapped hits now, got " + hits.length);
    assert(ms < 1000, "search must take < 1 s, took " + ms + " ms");
    console.log("    (J6 all-Kands search for 'राम' took " + ms + " ms, " + hits.length + " hits)");
  });

  await test("J7 'sundar kand chaupai 17' returns only Chaupai 17 in Sundar Kand (Sandeep's live case)", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    const hits = CT.searchAllKands("chaupai 17", 4);
    assert(hits.length === 5, "Sundar Chaupai 17 must be exactly 5 verses (SK-101..105), got " + hits.length);
    assert(CT.kandVerse(hits[0].kand, hits[0].verse).id === "SK-101",
      "first hit must be SK-101, got " + CT.kandVerse(hits[0].kand, hits[0].verse).id);
    assert(hits.every((h) => CT.kandVerse(h.kand, h.verse).type === "Chaupai 17"),
      "every hit must be Chaupai 17, got " + JSON.stringify(hits.map((h) => CT.kandVerse(h.kand, h.verse).type)));
    CT.renderJumpList("sundar kand chaupai 17");
    const rows = jumpRows(document);
    assert(rows.length === 5, "sheet must show exactly the 5 Chaupai 17 rows, got " + rows.length);
    assert(rows.every((r) => r.indexOf("Sundar Kand · Chaupai 17") === 0),
      "every row must be Sundar Kand · Chaupai 17, got " + JSON.stringify(rows));
    assert(CT.kandVerse(hits[0].kand, hits[0].verse).awadhi.indexOf("मन संतोष") === 0,
      "first hit must be 'मन संतोष…', got " + CT.kandVerse(hits[0].kand, hits[0].verse).awadhi.slice(0, 30));
    const scope = document.querySelector("#jumpScope").textContent;
    assert(/Search in Sundar Kand only/.test(scope), "scope must say Sundar Kand only, got: " + scope);
    assert(/5 results — showing 5/.test(scope), "scope must say 5 results, showing 5, got: " + scope);
  });

  await test("J8 'chaupai 17' without a prefix returns Chaupai 17 across Kands", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    const hits = CT.searchAllKands("chaupai 17");
    assert(hits.length === 36, "Chaupai 17 must be 36 verses across all 7 Kands, got " + hits.length);
    assert(hits.every((h) => CT.kandVerse(h.kand, h.verse).type === "Chaupai 17"),
      "every hit must be Chaupai 17");
    const kands = [...new Set(hits.map((h) => h.kand))];
    assert(kands.length === 7, "Chaupai 17 must be found in all 7 Kands, got " + kands.join(","));
    CT.renderJumpList("chaupai 17");
    const rows = jumpRows(document);
    assert(rows.length === 36, "sheet must show all 36 Chaupai 17 rows on one page, got " + rows.length);
    assert(rows.every((r) => r.indexOf("Chaupai 17") !== -1 && r.indexOf("Chaupai 1 ") === -1),
      "every row must be a Chaupai 17, got " + JSON.stringify(rows.slice(0, 3)));
  });

  await test("J9 a broad query pages past 40: 'Show more' reaches Chaupai 17", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    CT.renderJumpList("chaupai");
    let rows = jumpRows(document);
    assert(rows.length === 40, "first page must show 40 rows, got " + rows.length);
    let scope = document.querySelector("#jumpScope").textContent;
    assert(/showing 40/.test(scope), "scope must say showing 40, got: " + scope);
    assert(scope.indexOf(CT.jumpHits.length + " results") !== -1,
      "scope must show the full hit count (" + CT.jumpHits.length + "), got: " + scope);
    assert(CT.jumpHits.length > 4000, "broad 'chaupai' must match thousands of verses, got " + CT.jumpHits.length);
    let more = document.querySelector("#jumpList .jump-more-btn");
    assert(more, "a Show more button must be present");
    assert(more.textContent.indexOf("40 of") !== -1, "button must say 40 of N, got: " + more.textContent);
    let found = false, clicks = 0;
    while (clicks < 20 && !found) {
      more = document.querySelector("#jumpList .jump-more-btn");
      if (!more) break;
      more.click(); clicks++;
      rows = jumpRows(document);
      found = rows.some((r) => r.indexOf("Chaupai 17") !== -1);
    }
    assert(found, "paging must reach a Chaupai 17 row within 20 clicks, rows=" + rows.length);
    assert(rows.length > 40, "paging must grow the list past 40, got " + rows.length);
    scope = document.querySelector("#jumpScope").textContent;
    assert(new RegExp("showing " + rows.length).test(scope),
      "scope must track the shown count, got: " + scope);
  });

  await test("J10 'doha 10' is exact, and a bare number still matches any type numbered 10", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    const hits = CT.searchAllKands("doha 10");
    assert(hits.length === 9, "Doha 10 must be 9 verses across all 7 Kands, got " + hits.length);
    /* Display types include the doha_label variants "Doha 10क/10ख"
       (Bal + Uttar) — those ARE Doha 10 verses, so the match is
       "Doha 10" plus an optional Devanagari suffix letter, never
       "Doha 101" or "Doha 109". */
    assert(hits.every((h) => /^Doha 10[कखगघ]?$/.test(CT.kandVerse(h.kand, h.verse).type)),
      "every hit must be Doha 10 (or a 10क/10ख variant), got " + JSON.stringify(hits.map((h) => CT.kandVerse(h.kand, h.verse).type)));
    CT.renderJumpList("doha 10");
    const rows = jumpRows(document);
    assert(rows.length === 9, "sheet must show exactly the 9 Doha 10 rows, got " + rows.length);
    assert(rows.every((r) => r.indexOf("Doha 10") !== -1),
      "every row must be a Doha 10, got " + JSON.stringify(rows.slice(0, 3)));
    const numHits = CT.searchAllKands("10");
    assert(numHits.length > hits.length, "bare '10' must match more than just Doha 10, got " + numHits.length);
    assert(numHits.some((h) => CT.kandVerse(h.kand, h.verse).type === "Chaupai 10"),
      "bare '10' must still find Chaupai 10");
    assert(numHits.some((h) => CT.kandVerse(h.kand, h.verse).type === "Doha 10"),
      "bare '10' must still find Doha 10");
  });

  await test("J11 'Show more' extends the list in place — the sheet stays open (Dec 28 video 1)", async () => {
    const { CT, document } = newPage();
    await CT.preloadAllKands();
    /* Open the sheet the way the user does — one tap on the search
       button — so the backdrop guard is armed exactly as in real use. */
    document.querySelector("#searchBtn").click();
    assert(document.querySelector("#jumpSheet").hidden === false, "one tap must open the jump sheet");
    CT.renderJumpList("chaupai");
    assert(jumpRows(document).length === 40, "first page must show 40 rows");
    /* Past the 350 ms backdrop guard: without the fix, the detached
       Show-more button reads as a backdrop click and closes the sheet. */
    await sleep(400);
    let more = document.querySelector("#jumpList .jump-more-btn");
    assert(more, "a Show more button must be present");
    more.click();
    assert(document.querySelector("#jumpSheet").hidden === false,
      "the sheet must STAY open after Show more — it closed the whole sheet in Sandeep's video");
    assert(jumpRows(document).length === 80, "the list must grow to 80 rows in place, got " + jumpRows(document).length);
    more = document.querySelector("#jumpList .jump-more-btn");
    assert(more, "a second Show more button must be present");
    more.click();
    assert(document.querySelector("#jumpSheet").hidden === false, "the sheet must stay open after a second Show more");
    assert(jumpRows(document).length === 120, "the list must grow to 120 rows in place, got " + jumpRows(document).length);
    const scope = document.querySelector("#jumpScope").textContent;
    assert(/showing 120/.test(scope), "scope must track the shown count, got: " + scope);
  });

  console.log("== Search-anchored chant + listening flow (Dec 28) ==");
  /* Sandeep, Dec 28: searching / jumping to a verse first should
     anchor Chant Along — the matcher knows the context, so 1 word
     follows tentatively and 2 words lock. And the listening flow
     runs both ways: the pace flow keeps flowing through a
     recogniser dry stretch, and Arrow/Space/Page keys advance the
     verse by hand and re-anchor. */
  function firstContentWords(CT, i, n) {
    const ws = verseWords(CT, i);
    const out = [];
    ws.forEach((w) => { if (out.length < n && !CT.isStopWord(w)) out.push(w); });
    return out.join(" ");
  }
  function singleContentWord(CT, i) { return firstContentWords(CT, i, 1); }
  /* A content word of verse i that sounds like no content word in
     verses lo..hi (except i itself) — so a 1-word feed can only
     match verse i inside that window. */
  function uniqueWordNear(CT, i, lo, hi) {
    const ws = verseWords(CT, i);
    for (const w of ws) {
      if (CT.isStopWord(w)) continue;
      let shared = false;
      for (let j = lo; j <= hi && !shared; j++) {
        if (j === i) continue;
        for (const v of verseWords(CT, j)) {
          if (!CT.isStopWord(v) && CT.wordSim(w, v) > 0) { shared = true; break; }
        }
      }
      if (!shared) return w;
    }
    throw new Error("no unique content word in verse " + i + " vs " + lo + "-" + hi);
  }

  await test("A1 one heard word on the next anchored verse follows tentatively (interim)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0); // anchor = Sundarkand idx 58
    assert(CT.chantAnchorIdx === 58 && CT.chantAnchorKand === 4,
      "anchor must be set by entering Chant Along, anchor=" + CT.chantAnchorKand + ":" + CT.chantAnchorIdx);
    feed(CT, uniqueWordNear(CT, 59, 58, 62), false, T0 + 500); // 1 content word, unique to verse 59
    assert(CT.idx === 59, "1-word interim must tentatively follow to idx 59, idx=" + CT.idx);
    assert(CT.chantLiveTentative === true, "the move must be tentative");
    // A final with just that one word must NOT lock it.
    feed(CT, uniqueWordNear(CT, 59, 58, 62), true, T0 + 1000);
    assert(CT.idx === 59, "1-word final must stay on 59, idx=" + CT.idx);
    assert(CT.chantWordConfirmed === 0, "1 word must never confirm words");
  });

  await test("A2 two words lock the anchored verse on a final (unanchored needs three)", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    feed(CT, firstContentWords(CT, 58, 2), true, T0 + 500);
    assert(CT.idx === 58, "must stay on the anchor verse, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "2 anchored words must confirm words on a final");
    assert(CT.chantConfident === true, "anchored 2-word lock is confident");
    assert(/locked/.test(lineOf(document)) && /anchored/.test(lineOf(document)),
      "line must say locked + anchored: " + lineOf(document));
    assert(CT.flowLocks === 1, "anchored lock counts toward the pace flow, flowLocks=" + CT.flowLocks);
  });

  await test("A3 a new search re-anchors — the old anchor verse no longer follows", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    CT.jumpSearchHit(4, 100); // same-Kand search jump to idx 100
    assert(CT.idx === 100, "jump must land on 100, idx=" + CT.idx);
    assert(CT.chantAnchorIdx === 100, "anchor must move to 100, anchor=" + CT.chantAnchorIdx);
    // A word unique to the OLD anchor verse must not move the page.
    feed(CT, uniqueWordNear(CT, 58, 100, 104), false, T0 + 500);
    assert(CT.idx === 100, "old-anchor word must not move the page, idx=" + CT.idx);
    // A word unique to the next verse follows tentatively.
    feed(CT, uniqueWordNear(CT, 101, 100, 104), false, T0 + 1000);
    assert(CT.idx === 101, "new-anchor word must follow to 101, idx=" + CT.idx);
  });

  await test("A4 a strong 4-word match elsewhere does NOT win while the screen area matches (Dec 28 screen-first)", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const anchorPair = firstContentWords(CT, 58, 2);
    const far = headWords(CT, 98, 8);
    feed(CT, anchorPair + " " + far, true, T0 + 500);
    assert(CT.idx === 58, "screen area must win: stay on 58, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "anchored 2 words must lock on the screen verse");
    assert(CT.chantAnchorIdx === 58, "anchor must stay on 58, anchor=" + CT.chantAnchorIdx);
    assert(CT.screenFails === 0, "a screen-area match must reset the failure count, screenFails=" + CT.screenFails);
    /* After 3 finals with no screen-area match, the far match wins —
       on the 4th feed: the lock above also engaged the local window,
       which re-opens at the top of the next result after 3 local
       failures (the same shape as Z3/X4). */
    feed(CT, far, true, T0 + 1000);
    assert(CT.idx === 58, "1st failing final must not jump, idx=" + CT.idx);
    feed(CT, far, true, T0 + 1500);
    assert(CT.idx === 58, "2nd failing final must not jump, idx=" + CT.idx);
    feed(CT, far, true, T0 + 2000);
    assert(CT.idx === 58, "3rd failing final must not jump, idx=" + CT.idx);
    assert(CT.localFails === 3, "3 consecutive finals with no local match, localFails=" + CT.localFails);
    feed(CT, far, true, T0 + 2500);
    assert(CT.idx === 98, "after the sustained failure the far match must win, idx=" + CT.idx);
    assert(CT.chantAnchorIdx === 98, "anchor must move to the winning verse, anchor=" + CT.chantAnchorIdx);
  });

  await test("A5 a stale anchor (60 s+) falls back to the global 2/3/4 tiers", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0); // anchor set at T0
    feed(CT, firstContentWords(CT, 58, 2), true, T0 + 61000); // 61 s later
    assert(CT.chantWordConfirmed === 0, "stale anchor must not lock on 2 words");
    assert(CT.idx === 58, "page must stay, idx=" + CT.idx);
    feed(CT, singleContentWord(CT, 59), false, T0 + 61500);
    assert(CT.idx === 58, "stale anchor must not follow on 1 word either, idx=" + CT.idx);
  });

  await test("A6 two words lock the NEXT verse too when anchored", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    feed(CT, firstContentWords(CT, 59, 2), true, T0 + 500);
    assert(CT.idx === 59, "must advance to 59, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "anchored 2-word final must lock the next verse");
    assert(CT.flowLocks === 1, "flowLocks=" + CT.flowLocks);
  });

  await test("B1 anchored on Sundarkand Chaupai 17, a garbled result with a 4-word Bal Kand run stays put (Dec 28 video 2)", async () => {
    const { CT, document } = newPage();
    await CT.cacheKand(0); // Bal loaded, so the cross scan CAN find Bal verse 0
    assert(CT.kandIndexed(0), "Bal index must be built after cacheKand");
    chantAt(CT, 4, CT.VERSES, 101, T0); // SK-102, Chaupai 17 verse 2 — Sandeep's screen in the video
    /* Feed: 2 anchor words (SK-102) + the first 4 content words of
       Bal Kand verse 0 — a garbled opening result that matches the
       screen area AND has a 4-run in Bal Kand. Precondition: the
       cross scan really would find that 4-run. */
    const anchorPair = firstContentWords(CT, 101, 2);
    const bal0 = CT.normWords(BAL[0].awadhi).filter((w) => !CT.isStopWord(w)).slice(0, 4).join(" ");
    const heard = anchorPair + " " + bal0;
    const x0 = CT.crossKandBest(CT.normWords(heard), 4);
    assert(x0.kand === 0 && x0.best === 0 && x0.run >= 4,
      "precondition: cross scan must find a 4-run in Bal verse 0, got " + JSON.stringify(x0));
    feed(CT, heard, true, T0 + 500);
    assert(CT.currentKand === 4, "must stay in Sundarkand, kand=" + CT.currentKand);
    assert(CT.idx === 101, "must stay on Chaupai 17, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "anchored 2 words must lock on the screen verse");
    assert(CT.screenFails === 0, "a screen-area match must reset the failure count, screenFails=" + CT.screenFails);
    void document;
  });

  await test("B2 a search jump to Chaupai 17 anchors chanting there, and one garbled final cannot move it", () => {
    const { CT } = newPage();
    CT.setMode("chant"); // entering Chant Along on verse 0
    CT.jumpSearchHit(4, 101); // search jump to SK-102 (Chaupai 17)
    assert(CT.idx === 101, "jump must land on 101, idx=" + CT.idx);
    assert(CT.chantAnchorKand === 4 && CT.chantAnchorIdx === 101,
      "search jump must anchor on 101, anchor=" + CT.chantAnchorKand + ":" + CT.chantAnchorIdx);
    /* One full Kishkindha final: before the fix the cross scan jumped
       Kands on the first garbled result. Now the screen area has not
       failed yet, so the page must stay. */
    feed(CT, KISH[7].awadhi, true, T0 + 500);
    assert(CT.currentKand === 4, "one garbled final must not jump Kands, kand=" + CT.currentKand);
    assert(CT.idx === 101, "must stay on Chaupai 17, idx=" + CT.idx);
    assert(CT.screenFails === 1, "one failing final, screenFails=" + CT.screenFails);
  });

  await test("B3 20 s without a screen-area match also re-opens the cross-Kand scan", async () => {
    const { CT } = newPage();
    await CT.cacheKand(3);
    chantAt(CT, 4, CT.VERSES, 58, T0);
    feed(CT, KISH[7].awadhi, true, T0 + 500); // 1 failing final
    assert(CT.currentKand === 4, "1st feed must not jump, kand=" + CT.currentKand);
    feed(CT, KISH[7].awadhi, true, T0 + 21000); // 21 s later — the time rule, not the count rule
    assert(CT.currentKand === 3, "after 20 s without a screen match the jump must fire, kand=" + CT.currentKand);
    assert(CT.idx === 7, "must land on KK-008, idx=" + CT.idx);
  });

  await test("A7 Chant Along shows 'Start here: search, then chant' and one tap opens the jump sheet", () => {
    const { CT, document } = newPage();
    CT.setMode("chant");
    const btn = document.querySelector("#chantSearchBtn");
    assert(btn, "chant search button must exist");
    assert(/Start here: search/.test(btn.textContent),
      "button must say Start here: search, got: " + btn.textContent);
    assert(/search first/.test(lineOf(document)),
      "chant line must say search first: " + lineOf(document));
    btn.click();
    assert(document.querySelector("#jumpSheet").hidden === false, "one tap must open the jump sheet");
  });

  await test("A8 the pace flow keeps flowing through a recogniser dry stretch (no 3 s freeze)", () => {
    const { CT, document, dt } = flowSetup();
    tick(CT, T0 + dt + 1000);
    tick(CT, T0 + dt + 2000);
    const before = litCounts(document);
    tick(CT, T0 + dt + 4000);
    tick(CT, T0 + dt + 6000);
    const after = litCounts(document);
    assert(CT.flowFrozen === false, "flow must never freeze in a dry stretch");
    assert(CT.flowActive === true, "flow must stay active through the silence");
    assert(after.tent > before.tent || CT.idx === 10,
      "clock must keep lighting/advancing past 3 s, tent " + before.tent + " -> " + after.tent + ", idx=" + CT.idx);
    assert(CT.idx <= 12, "cap: never more than 3 verses ahead of the last verified verse (9), idx=" + CT.idx);
    const cur = CT.idx;
    feed(CT, headWords(CT, cur, 6), false, T0 + dt + 6500);
    assert(CT.flowActive === true, "flow must stay active after the re-verifying result");
    assert(CT.flowFrozen === false, "still not frozen");
    assert(CT.idx === cur, "re-verification must hold the clock verse, idx=" + CT.idx);
  });

  await test("A9 ArrowRight advances and re-anchors; the jump sheet keeps its arrows", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const key = (k, target) => {
      const ev = new document.defaultView.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
      (target || document).dispatchEvent(ev);
    };
    key("ArrowRight");
    assert(CT.idx === 59, "ArrowRight must advance, idx=" + CT.idx);
    assert(CT.chantAnchorIdx === 59, "manual advance must re-anchor, anchor=" + CT.chantAnchorIdx);
    // One heard word from the next verse follows from the new anchor.
    feed(CT, uniqueWordNear(CT, 60, 59, 63), false, T0 + 500);
    assert(CT.idx === 60, "words after a manual advance must follow from there, idx=" + CT.idx);
    key("ArrowLeft");
    assert(CT.idx === 59, "ArrowLeft must go back, idx=" + CT.idx);
    assert(CT.chantAnchorIdx === 59, "going back re-anchors too, anchor=" + CT.chantAnchorIdx);
    // Jump sheet open: arrows belong to the search box, not the page.
    document.querySelector("#searchBtn").click();
    assert(document.querySelector("#jumpSheet").hidden === false, "jump sheet must be open");
    const input = document.querySelector("#jumpInput");
    input.focus();
    key("ArrowRight", input);
    assert(CT.idx === 59, "ArrowRight in the search box must not advance, idx=" + CT.idx);
    key(" ", input);
    assert(CT.idx === 59, "Space in the search box must not advance, idx=" + CT.idx);
  });

  console.log("== Projector focus mode, wide screens only (Dec 28) ==");
  /* Sandeep will project the laptop at the Path: once Chant Along
     locks, the top and bottom menus hide on a wide screen, leaving
     the side Kand list and the verse, with a Following status pill
     and the SAME verse type size as every other verse (Dec 28:
     the 38px focus enlargement and the 1.35x active-verse
     enlargement were removed — changing the font size on advance
     or on focus was distracting and reflowed the layout). The
     phone layout must be untouched. */

  await test("K0 focus-mode CSS lives only inside the wide-screen media query", () => {
    const style = HTML.slice(HTML.indexOf("<style>"), HTML.indexOf("</style>"));
    const mq = "@media (min-width:900px) and (pointer:fine)";
    const mqAt = style.indexOf(mq);
    assert(mqAt >= 0, "wide media query must exist");
    const firstFocus = style.indexOf("body.focus-mode");
    assert(firstFocus > mqAt, "no focus-mode rule may appear before the wide media query");
    const block = style.slice(mqAt);
    assert(/body\.focus-mode header[^}]*opacity:0/.test(block), "focus CSS must fade the header out (opacity:0)");
    assert(/body\.focus-mode header[^}]*visibility:hidden/.test(block), "focus CSS must hide the header with visibility:hidden");
    assert(!/body\.focus-mode header[^}]*display:none/.test(block), "focus hiding must be a fade, never display:none (that jumps the layout)");
    assert(/body\.focus-mode \.top-stack/.test(block), "focus CSS must hide the top control bar");
    assert(/body\.focus-mode \.player-in>\*:not\(\.kand-progress\):not\(\.overall-progress\)[^}]*opacity:0/.test(block), "focus CSS must fade the player rows except the two progress rows");
    assert(/body\.focus-mode \.tabbar[^}]*opacity:0/.test(block), "focus CSS must fade the tab bar");
    assert(!/body\.focus-mode \.bottom-stack[^}]*opacity:0/.test(block), "focus must NOT fade the whole bottom stack — that would hide the progress rows, and a child cannot override a parent's opacity");
    assert(/body\.focus-mode \.kand-progress,body\.focus-mode \.overall-progress\{opacity:1;visibility:visible/.test(block), "both progress rows must stay visible in focus mode (Dec 28, Jan 1: the overall row was missing from the exemption, so desktop focus showed a single bar)");
    assert(!/body\.focus-mode \.verses\{padding-top/.test(block), "focus must not change the verses padding (that shifts the verses)");
    assert(!/body\.focus-mode \.awadhi\{font-size/.test(block), "focus must never change the verse font size (one size at all times, Dec 28)");
    assert(!/\.verse\.active \.awadhi\{font-size/.test(style), "the current verse must be exactly the same size as every other verse (no 1.35x active enlargement, Dec 28)");
    assert(/body\.focus-mode \.focus-status/.test(block), "focus CSS must show the status pill");
    assert(/min-width: 900px\) and \(pointer: fine\)/.test(HTML),
      "JS wide-screen gate must use the same query");
  });

  await test("K1 a lock engages projector focus on a wide screen", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(CT.focusLocked === true, "a final lock must latch focus");
    assert(document.body.classList.contains("focus-mode"), "focus-mode class must be on after the lock");
    const pill = document.querySelector("#focusStatus");
    assert(pill.hidden === false, "status pill must be visible in focus");
    assert(/Following/.test(pill.textContent) && /Sundar Kand/.test(pill.textContent),
      "pill must name the follow state and Kand, got: " + pill.textContent);
  });

  await test("K2 no focus on a narrow screen, and none before the first lock", () => {
    const { CT, document } = newPage(); // narrow: every matchMedia query answers false
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(CT.focusLocked === true, "the lock still latches on narrow — only the hiding is gated");
    assert(!document.body.classList.contains("focus-mode"), "narrow screen must never enter focus");
    assert(document.querySelector("#focusStatus").hidden === true, "status pill must stay hidden on narrow");
    const w = newPage({ wide: true });
    chantAt(w.CT, 4, w.CT.VERSES, 58, T0); // chanting, no lock yet
    assert(w.CT.focusLocked === false, "nothing locked yet");
    assert(!w.document.body.classList.contains("focus-mode"), "chanting without a lock must not hide menus");
  });

  await test("K3 Esc brings the menus back first, and stopping the mic restores them", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus must be on after the lock");
    const esc = () => document.dispatchEvent(
      new document.defaultView.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    esc();
    assert(!document.body.classList.contains("focus-mode"), "first Esc must bring the menus back");
    assert(CT.chantMode === true, "first Esc must stay in Chant Along");
    assert(CT.chantListening === true, "mic must keep listening after the first Esc");
    esc();
    assert(CT.chantMode === false, "second Esc must exit Chant Along");
    assert(!document.body.classList.contains("focus-mode"), "menus must be back after exiting");
    const p2 = newPage({ wide: true });
    chantAt(p2.CT, 4, p2.CT.VERSES, 58, T0);
    lockVerse(p2.CT, 58, T0);
    assert(p2.document.body.classList.contains("focus-mode"), "focus on in second page");
    p2.CT.stopChant();
    assert(!p2.document.body.classList.contains("focus-mode"), "stopChant must restore the menus");
  });

  await test("K4 mouse move does NOT exit focus; a verse tap does; the next lock re-engages it", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus on");
    // Dec 28 fix: a laptop mouse moves constantly — mouse move used
    // to flicker the whole layout mid-chant, so it no longer exits.
    document.dispatchEvent(new document.defaultView.MouseEvent("mousemove", { bubbles: true }));
    document.dispatchEvent(new document.defaultView.MouseEvent("mousemove", { bubbles: true }));
    assert(document.body.classList.contains("focus-mode"), "mouse move must NOT bring the menus back");
    const verses = document.querySelectorAll(".verse");
    verses[61].click();
    assert(!document.body.classList.contains("focus-mode"), "verse tap must bring the menus back");
    assert(CT.idx === 58, "verse tap in focus must not jump, idx=" + CT.idx);
    lockVerse(CT, 58, T0 + 5000); // a lock re-engages focus after a manual exit
    assert(document.body.classList.contains("focus-mode"), "next lock must re-engage focus");
  });

  await test("K5 focus shows Kand + verse status and keeps the side Kand list", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    const pill = document.querySelector("#focusStatus");
    assert(pill.hidden === false, "status pill must be visible in focus");
    assert(/Following/.test(pill.textContent) && /Sundar Kand/.test(pill.textContent),
      "pill must name the Kand, got: " + pill.textContent);
    const typeRe = new RegExp(CT.VERSES[58].type.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    assert(typeRe.test(pill.textContent), "pill must name the verse, got: " + pill.textContent);
    const side = document.querySelectorAll("#sideKands .side-kand");
    assert(side.length === 7, "side Kand list must have 7 entries");
    assert(side[4].classList.contains("active"), "current Kand (Sundar) must be highlighted in the side list");
  });

  await test("K6 the Kand progress row stays visible AND live in focus mode", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus must be on after the lock");
    const label = document.querySelector("#progLabel");
    const fill = document.querySelector("#progFill");
    const pct = document.querySelector("#progPct");
    const label58 = label.textContent, fill58 = fill.style.width;
    assert(/Sundar Kand/.test(label58), "progress label must name the Kand in focus, got: " + label58);
    assert(label58.indexOf(CT.VERSES[58].type) >= 0, "progress label must name the current verse in focus, got: " + label58);
    lockVerse(CT, 59, T0 + 5000); // advance while focus is on
    assert(document.body.classList.contains("focus-mode"), "focus must stay on through the advance");
    assert(label.textContent.indexOf(CT.VERSES[59].type) >= 0, "progress label must follow the advance in focus, got: " + label.textContent);
    assert(fill.style.width !== fill58, "progress fill must move on the advance in focus (" + fill58 + " -> " + fill.style.width + ")");
    assert(/%/.test(pct.textContent), "progress % must keep showing in focus, got: " + pct.textContent);
  });

  console.log("== Smooth following (Dec 28) ==");
  /* Sandeep's retest video: matching worked (Chaupai 16 → Doha 16 →
     Chaupai 17 locked and followed, no Bal Kand jump) but the screen
     was rough and jumpy — every advance snapped, a 700 ms re-check
     fired a second scroll, focus flickered, and every advance
     flashed the whole card. The follow must glide like a page
     scrolling under a fixed reading position. */

  /* Fake layout geometry in jsdom (no real layout engine): give the
     verse at `verseIdx` an offsetTop and the #verses pane a
     clientHeight, and record every scrollTo on the pane (the spy
     also moves scrollTop, as a finished glide would). */
  function fakeScrollGeometry(document, verseIdx, offsetTop, clientHeight) {
    const verses = document.querySelector("#verses");
    const calls = [];
    verses.scrollTo = (opts) => { calls.push(opts); verses.scrollTop = opts.top; };
    Object.defineProperty(verses, "clientHeight", { value: clientHeight, configurable: true });
    const el = document.querySelectorAll(".verse")[verseIdx];
    Object.defineProperty(el, "offsetTop", { value: offsetTop, configurable: true });
    return { verses, calls };
  }

  await test("M0 chant scroll is smooth, not a snap — only a very long jump snaps", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const g = fakeScrollGeometry(document, 58, 500, 1000);
    CT.scrollActive();
    assert(g.calls.length === 1, "one scroll, got " + g.calls.length);
    assert(g.calls[0].top === 200, "anchor 30%: top must be 500-300=200, got " + g.calls[0].top);
    assert(g.calls[0].behavior === "smooth", "chant scroll must be smooth, got " + g.calls[0].behavior);
    // A very long jump still snaps (dist > 2.5 viewports).
    Object.defineProperty(document.querySelectorAll(".verse")[58], "offsetTop", { value: 100000, configurable: true });
    CT.scrollActive();
    assert(g.calls.length === 2, "long jump must issue a second scroll, got " + g.calls.length);
    assert(g.calls[1].behavior === "auto", "long jump must snap, got " + g.calls[1].behavior);
  });

  await test("M1 a tentative interim move does not scroll; the confirming final scrolls once", async () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const g = fakeScrollGeometry(document, 59, 560, 1000);
    // Interim: first words of verse 59 — the highlight moves, the page must not.
    feed(CT, verseWords(CT, 59).slice(0, 4).join(" "), false, T0 + 100);
    assert(CT.idx === 59, "interim must move the highlight to 59, idx=" + CT.idx);
    assert(g.calls.length === 0, "interim must not scroll, got " + g.calls.length);
    // Final on the same verse locks it — now the page glides once.
    feed(CT, headWords(CT, 59, 8), true, T0 + 200);
    assert(CT.idx === 59, "final must stay on 59, idx=" + CT.idx);
    assert(g.calls.length === 1, "final must scroll exactly once, got " + g.calls.length);
    assert(g.calls[0].behavior === "smooth", "final scroll must be smooth, got " + g.calls[0].behavior);
    assert(g.calls[0].top === 260, "anchor 30%: top must be 560-300=260, got " + g.calls[0].top);
    await sleep(850); // past the 700 ms re-check: it must not fire a second scroll
    assert(g.calls.length === 1, "re-check must not double-scroll, got " + g.calls.length);
  });

  await test("M2 rapid confirmed advances retarget one glide — no scroll queue", async () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const verses = document.querySelector("#verses");
    const calls = [];
    verses.scrollTo = (opts) => { calls.push(opts); verses.scrollTop = opts.top; };
    Object.defineProperty(verses, "clientHeight", { value: 1000, configurable: true });
    Object.defineProperty(document.querySelectorAll(".verse")[59], "offsetTop", { value: 560, configurable: true });
    Object.defineProperty(document.querySelectorAll(".verse")[60], "offsetTop", { value: 620, configurable: true });
    lockVerse(CT, 59, T0 + 100);
    lockVerse(CT, 60, T0 + 200);
    assert(CT.idx === 60, "must be on 60, idx=" + CT.idx);
    assert(calls.length === 2, "two advances must issue two scrolls (retarget), got " + calls.length);
    assert(calls[0].top === 260 && calls[1].top === 320,
      "each verse must glide to the 30% anchor, got " + calls.map((c) => c.top).join(","));
    assert(calls.every((c) => c.behavior === "smooth"), "both scrolls must be smooth");
    await sleep(850);
    assert(calls.length === 2, "no re-check or queued scroll may follow, got " + calls.length);
  });

  await test("M3 focus stays locked through >8 s of heard-but-unmatched words", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus on after lock");
    const line = () => document.querySelector("#chantLineText").textContent;
    for (let t = 3000; t <= 12000; t += 3000) {
      feed(CT, "कलम किताब मेज़ कुर्सी", true, T0 + t);
    }
    assert(/can't match/.test(line()), "no-match hint must still show after 8 s: " + line());
    assert(CT.focusLocked === true, "focus must stay locked through unmatched words");
    assert(document.body.classList.contains("focus-mode"), "menus must stay hidden through unmatched words");
  });

  await test("M5 no whole-card flash on a chant advance; Listen mode keeps it", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    const a = document.querySelector(".verse.active");
    assert(a && !a.classList.contains("just-switched"), "chant advance must not flash the card");
    // Listen mode: the next button advances with the flash.
    const p2 = newPage();
    p2.document.querySelector("#nextBtn").click();
    const b = p2.document.querySelector(".verse.active");
    assert(b && b.classList.contains("just-switched"), "Listen advance must keep the flash");
  });

  await test("M6 each advance glides the next verse into the same 30% anchor spot", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    const g = fakeScrollGeometry(document, 58, 1000, 1000);
    CT.scrollActive();
    assert(g.calls.length === 1 && g.calls[0].top === 700,
      "verse 58 must sit at 1000-300=700, got " + JSON.stringify(g.calls));
    // Advance to 59: its top (1060) must glide to the same 300 px spot.
    Object.defineProperty(document.querySelectorAll(".verse")[59], "offsetTop", { value: 1060, configurable: true });
    lockVerse(CT, 59, T0 + 100);
    assert(g.calls.length === 2, "advance must scroll once more, got " + g.calls.length);
    assert(g.calls[1].top === 760, "verse 59 must sit at 1060-300=760, got " + g.calls[1].top);
  });

  /* False-lock break (Jan 1, 2027 — Sandeep's live test: the app
     locked Sundar Kand Chaupai 1 on shared words while the chant was
     at Chaupai 10+, and stayed stuck: the local window trapped it,
     the 3-failed-finals escape never fires on sung audio (finals are
     scarce), and any 1-word fuzzy hit resets the 20 s timer. FL1
     proves a strong far match on interims breaks the window on the
     4th result; FL2 proves a weak far match never does; FL3 proves
     the break re-locks on the new verse and the window re-engages
     there. Verse 17 stands in for the sample's location (Chaupai
     10+): its head words have no 2-run in verses 0–4, so the
     streak can accumulate. */
  await test("FL1 a false lock on verse 0 breaks on the 4th interim carrying a 4-word run from a far verse", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    lockVerse(CT, 0, T0);
    assert(CT.localWindow === true, "verse 0 must lock and engage the window");
    const far = headWords(CT, 17, 8);
    for (let n = 1; n <= 3; n++) {
      feed(CT, far, false, T0 + n * 500);
      assert(CT.idx === 0, "feed " + n + " must not jump yet, idx=" + CT.idx);
    }
    feed(CT, far, false, T0 + 2000);
    assert(CT.idx === 17, "4th interim with the far 4-run must break the window, idx=" + CT.idx);
    assert(CT.localWindow === false, "the window must be open after the break");
  });

  await test("FL2 a weak far match (3 words) never breaks a false lock", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    lockVerse(CT, 0, T0);
    const weak = headWords(CT, 17, 3) + " कलम किताब"; // 3-word run + filler, below the certain tier
    for (let n = 1; n <= 4; n++) feed(CT, weak, false, T0 + n * 500);
    assert(CT.idx === 0, "a 3-word far match must not break the lock, idx=" + CT.idx);
    assert(CT.localWindow === true, "the window must stay engaged");
  });

  await test("FL3 after the break a confirming final locks the new verse and re-engages the window there", () => {
    const { CT } = newPage();
    chantAt(CT, 4, CT.VERSES, 0, T0);
    lockVerse(CT, 0, T0);
    const far = headWords(CT, 17, 8);
    for (let n = 1; n <= 4; n++) feed(CT, far, false, T0 + n * 500);
    assert(CT.idx === 17, "must be on 17 after the break, idx=" + CT.idx);
    feed(CT, far, true, T0 + 2500);
    assert(CT.idx === 17, "confirming final must stay on 17, idx=" + CT.idx);
    assert(CT.chantWordConfirmed > 0, "the far verse must lock");
    assert(CT.localWindow === true, "the window must re-engage on the new verse");
  });

  await test("BOOT1 a fresh open restores the saved Kand (Bal Kand) instead of always landing on Sundar Kand", async () => {
    const { CT } = newPage({ seedState: { kand: 0, idx: 0 } });
    for (let i = 0; i < 40 && CT.currentKand !== 0; i++) await sleep(50);
    assert(CT.currentKand === 0, "boot must restore the saved Kand, kand=" + CT.currentKand);
    assert(CT.idx === 0, "boot must restore the saved verse, idx=" + CT.idx);
  });

  await test("Q1 cold start: a fresh page jumps to a Sundarkand verse on the first result (phone dies / new device)", () => {
    const { CT } = newPage();
    CT.chantMode = true;
    CT.chantListening = true;
    CT.flowSetTime(T0);
    /* Boot state: Sundar Kand, idx 0, nothing confirmed, no anchor —
       the screen gate is open and coldStart is true, so the first
       result scans the whole book. */
    feed(CT, headWords(CT, 17, 8), false, T0 + 500);
    assert(CT.idx === 17, "cold start must jump to the heard verse, idx=" + CT.idx);
    assert(CT.currentKand === 4, "must stay in Sundar Kand, kand=" + CT.currentKand);
  });

  await test("Q2 cold start: a fresh page jumps to another Kand on the first result", async () => {
    const { CT } = newPage();
    await CT.cacheKand(3); // Kishkindha warm, so the jump can land at once
    CT.chantMode = true;
    CT.chantListening = true;
    CT.flowSetTime(T0);
    feed(CT, KISH[7].awadhi, false, T0 + 500);
    assert(CT.currentKand === 3, "cold start must jump Kands, kand=" + CT.currentKand);
    assert(CT.idx === 7, "must land on Kishkindha Chaupai 1, idx=" + CT.idx);
  });

  await test("Q3 locked on Bal Kand: Sundarkand audio escapes and jumps Kands after failing finals", async () => {
    const { CT } = newPage();
    const sundarWords = headWords(CT, 17, 8); // capture before switching Kand
    await CT.cacheKand(4); // Sundar cached, so the jump back can land at once
    chantAt(CT, 0, BAL, 50, T0);
    lockVerse(CT, 50, T0);
    assert(CT.localWindow === true, "verse 50 must lock and engage the window");
    assert(CT.currentKand === 0, "must be on Bal Kand, kand=" + CT.currentKand);
    for (let n = 1; n <= 4; n++) feed(CT, sundarWords, true, T0 + n * 500);
    console.log("    (Q3 after 4 failing finals: kand=" + CT.currentKand + " idx=" + CT.idx + " localWindow=" + CT.localWindow + ")");
    if (CT.currentKand !== 4) {
      /* The 20 s escape is the other path — a long pause with no local
         hit opens the window, and the next result runs the cross-Kand scan. */
      feed(CT, sundarWords, true, T0 + 25000);
      console.log("    (Q3 after the 25 s feed: kand=" + CT.currentKand + " idx=" + CT.idx + ")");
    }
    assert(CT.currentKand === 4, "it must jump to Sundar Kand, kand=" + CT.currentKand);
    assert(CT.idx === 17, "must land on Sundarkand verse 17, idx=" + CT.idx);
  });

  await test("O1 the overall bar shows verses finished over 6,173 (Sundar verse 17 = 68%)", () => {
    const { CT, document } = newPage();
    chantAt(CT, 4, CT.VERSES, 17, T0);
    lockVerse(CT, 17, T0);
    const fill = document.querySelector("#overallFill");
    const pct = document.querySelector("#overallPct");
    assert(fill.style.width === "67.6%", "overall fill must be 67.6%, got: " + fill.style.width);
    assert(pct.textContent === "68%", "overall % must read 68%, got: " + pct.textContent);
    chantAt(CT, 0, BAL, 0, T0);
    lockVerse(CT, 0, T0);
    /* CSSOM normalizes "0.0%" to "0%" on read-back (real browsers do
       this too) — the value written is (0/6173*100).toFixed(1)+"%". */
    assert(document.querySelector("#overallFill").style.width === "0%", "Bal Kand verse 0 must read 0%, got: " + document.querySelector("#overallFill").style.width);
    assert(document.querySelector("#overallPct").textContent === "0%", "Bal Kand verse 0 must read 0%, got: " + document.querySelector("#overallPct").textContent);
  });

  await test("O2 the overall bar carries one tick per Kand boundary at the cumulative verse counts", () => {
    const { document } = newPage();
    const ticks = Array.from(document.querySelectorAll(".overall-progress .tick"));
    assert(ticks.length === 6, "must be 6 ticks (7 Kands, last ends at 100%), got: " + ticks.length);
    const want = ["31.7%", "58.4%", "64.2%", "67.3%", "72.8%", "85.8%"];
    ticks.forEach((t, i) => assert(t.style.left === want[i], "tick " + (i + 1) + " must sit at " + want[i] + ", got: " + t.style.left));
  });

  await test("O3 the overall bar stays live in focus mode and moves on a big advance", () => {
    const { CT, document } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus must be on after the lock");
    const fill = document.querySelector("#overallFill");
    assert(fill.style.width === "68.2%", "overall fill at verse 58 must be 68.2%, got: " + fill.style.width);
    chantAt(CT, 4, CT.VERSES, 120, T0 + 5000);
    lockVerse(CT, 120, T0 + 5000);
    assert(document.body.classList.contains("focus-mode"), "focus must stay on through the advance");
    assert(fill.style.width === "69.2%", "overall fill at verse 120 must be 69.2%, got: " + fill.style.width);
  });

  await test("O4 the overall bar stays visible in desktop focus mode (Jan 1: both bars, never one)", () => {
    const { CT, document, window } = newPage({ wide: true });
    chantAt(CT, 4, CT.VERSES, 58, T0);
    lockVerse(CT, 58, T0);
    assert(document.body.classList.contains("focus-mode"), "focus must be on after the lock");
    const row = document.querySelector(".overall-progress");
    const cs = window.getComputedStyle(row);
    assert(cs.visibility !== "hidden", "overall bar must not be hidden in focus mode, visibility=" + cs.visibility);
    assert(parseFloat(cs.opacity) > 0.9, "overall bar must be fully visible in focus mode, opacity=" + cs.opacity);
    const krow = document.querySelector(".kand-progress");
    const kcs = window.getComputedStyle(krow);
    assert(kcs.visibility !== "hidden", "Kand bar must not be hidden in focus mode");
    assert(parseFloat(kcs.opacity) > 0.9, "Kand bar must be fully visible in focus mode, opacity=" + kcs.opacity);
    /* Live in focus too: the fill moves on the advance. */
    const fill = document.querySelector("#overallFill");
    chantAt(CT, 4, CT.VERSES, 120, T0 + 5000);
    lockVerse(CT, 120, T0 + 5000);
    assert(fill.style.width === "69.2%", "overall fill must move in focus mode, got: " + fill.style.width);
  });

  await test("G5 the flow-speed dial is always visible in Chant Along, muted until the flow runs, and + works before the first lock", () => {
    const { CT, document, window } = newPage();
    const row = document.querySelector("#flowSpeedRow");
    assert(row, "flow speed row must exist");
    /* Always visible: the old visibility:hidden is gone, even with
       the flow off — the dial must be findable before the first lock. */
    const vis = window.getComputedStyle(row).visibility;
    assert(vis !== "hidden", "dial must not be hidden before the flow starts, visibility=" + vis);
    /* Muted until the flow runs (no .on), full once it runs. */
    assert(!row.classList.contains("on"), "dial must start muted (no .on) before the flow runs");
    /* + works before the first lock: 1.0 -> 1.1, and the choice
       applies when the flow starts. */
    document.querySelector("#flowSpeedUp").click();
    assert(document.querySelector("#flowSpeedVal").textContent === "1.1×", "tap + before the lock must read 1.1×, got: " + document.querySelector("#flowSpeedVal").textContent);
    assert(CT.flowSpeedMul === 1.1, "flowSpeedMul must be 1.1 after one tap +, got: " + CT.flowSpeedMul);
    const i = 8;
    chantAt(CT, 4, CT.VERSES, i, T0);
    lockVerse(CT, i, T0);
    lockVerse(CT, i + 1, T0 + 4000);
    assert(CT.flowActive === true, "flow should be active after 2 locks");
    assert(row.classList.contains("on"), "dial must go full (.on) once the flow runs");
    assert(document.querySelector("#flowSpeedVal").textContent === "1.1×", "the pre-set 1.1× must survive the flow start, got: " + document.querySelector("#flowSpeedVal").textContent);
  });

  await test("G6 a set speed sticks across mic stop and Kand switch, driven from the dial (Jan 1: the person set it, they know the speed)", () => {
    const { CT, document } = newPage();
    document.querySelector("#flowSpeedUp").click();
    document.querySelector("#flowSpeedUp").click(); // 1.2×
    assert(CT.flowSpeedMul === 1.2, "speed must be 1.2× after two taps +, got: " + CT.flowSpeedMul);
    CT.flowReset(); // mic stop
    assert(CT.flowSpeedMul === 1.2, "speed must survive mic stop, got: " + CT.flowSpeedMul);
    assert(document.querySelector("#flowSpeedVal").textContent === "1.2×", "dial must still read 1.2× after mic stop, got: " + document.querySelector("#flowSpeedVal").textContent);
    CT.applyKandData(0, BAL, 0); // Kand switch to Bal
    assert(CT.flowSpeedMul === 1.2, "speed must survive Kand switch, got: " + CT.flowSpeedMul);
    assert(document.querySelector("#flowSpeedVal").textContent === "1.2×", "dial must still read 1.2× after Kand switch, got: " + document.querySelector("#flowSpeedVal").textContent);
  });

  const failed = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed" +
    (failed.length ? " — FAILED: " + failed.map((r) => r.name).join("; ") : ""));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error("HARNESS ERROR: " + (e && e.stack || e));
  process.exit(2);
});
