/* Lab harness for the Akhand Ramayan Chant Along matcher + pace flow.
   Dec 24, 2026 — 32 tests (17 regression from the Dec 23 suite, rebuilt
   after /tmp was wiped by a VM replacement, + 9 pace-flow tests, + 6
   Dec 24 live-audio tests: L1/L2 replay Sandeep's 94 s sample chant,
   P1 checks the pace estimator, S1/S2 check the stuck-at-Doha-60
   relocation, N1 checks the no-match hint).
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

function newPage() {
  const dom = new JSDOM(HTML, {
    url: "https://akhand-ramayan.pages.dev/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      window.matchMedia = (q) => ({
        matches: false, media: q,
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
      if (CT.idx === i + 2 && advancedAt < 0) advancedAt = t;
    }
    assert(advancedAt >= 0, "verse never advanced on the clock");
    assert(CT.idx === i + 2, "idx=" + CT.idx + " want " + (i + 2));
    assert(CT.flowActive === true, "flow still active after the clock advance");
    assert(CT.flowLastVerified === i + 1, "advance was tentative, last verified stays " + (i + 1));
    const lit = litCounts(document);
    assert(lit.tent > 0, "new verse has tentatively lit words");
  });
  await test("F4 the flow freezes after ~3s of recognition silence", () => {
    const { CT, document, dt } = flowSetup();
    tick(CT, T0 + dt + 1000);
    tick(CT, T0 + dt + 2000);
    const before = litCounts(document);
    tick(CT, T0 + dt + 3000);
    const atFreeze = litCounts(document);
    assert(atFreeze.tent > before.tent, "still flowing at 3s (tent " + before.tent + " -> " + atFreeze.tent + ")");
    tick(CT, T0 + dt + 4000);
    tick(CT, T0 + dt + 6000);
    const after = litCounts(document);
    assert(after.tent === atFreeze.tent, "frozen: tent " + atFreeze.tent + " -> " + after.tent);
    assert(CT.flowFrozen === true, "flowFrozen must be true");
    /* A result arrives again: the flow unfreezes. */
    feed(CT, headWords(CT, 9, 4), false, T0 + dt + 6500);
    assert(CT.flowFrozen === false, "flow must unfreeze on the next result");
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
  await test("F6 a wrong-verse verification snaps back and stops the flow", () => {
    const { CT, document, dt, i } = flowSetup();
    feed(CT, headWords(CT, i + 3, 12), true, T0 + dt + 1000);
    assert(CT.idx === i + 3, "matcher snapped to the jump verse, idx=" + CT.idx);
    assert(CT.flowActive === false, "flow must stop on a wrong-verse verification");
    assert(CT.flowLocks === 1, "the jump lock is the first fresh lock, flowLocks=" + CT.flowLocks);
    const before = litCounts(document);
    tick(CT, T0 + dt + 2000);
    tick(CT, T0 + dt + 3000);
    assert(CT.idx === i + 3, "no clock advance after the stop, idx=" + CT.idx);
    const after = litCounts(document);
    assert(after.tent === before.tent && after.sung === before.sung,
      "no clock lighting after the stop (tent " + before.tent + " -> " + after.tent + ")");
  });
  await test("F7 the flow never gets more than 1 verse ahead of the last verified verse", () => {
    const { CT, document, dt, i } = flowSetup();
    let maxIdx = i + 1;
    for (let t = 0; t <= 40000; t += 100) {
      const now = T0 + dt + t;
      if (t % 2000 === 0) feed(CT, "राम राम", false, now);
      tick(CT, now);
      if (CT.idx > maxIdx) maxIdx = CT.idx;
    }
    assert(maxIdx === i + 2, "max idx reached=" + maxIdx + " want " + (i + 2));
    assert(CT.idx === i + 2, "idx=" + CT.idx + " want " + (i + 2));
    assert(CT.flowActive === true, "flow still active (capped, not stopped)");
    assert(CT.flowLastVerified === i + 1, "last verified stays " + (i + 1));
    const lit = litCounts(document);
    assert(lit.tent === lit.total, "capped verse fully lit tentatively: tent=" + lit.tent + "/" + lit.total);
  });
  await test("F8 tap-to-resync kills the flow", () => {
    const { CT, document, i } = flowSetup();
    assert(CT.flowActive === true, "flow active before the tap");
    const verses = document.querySelectorAll(".verse");
    verses[i + 3].click();
    assert(CT.flowActive === false, "flow must stop on tap-to-resync");
    assert(CT.idx === i + 3, "idx=" + CT.idx + " want " + (i + 3));
    assert(CT.flowLocks === 0, "locks reset by the tap");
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
    assert(leftAt >= 0 && leftAt <= 8.1, "must leave idx 342 within the first 3 finals, left at " + leftAt + "s");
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

  const failed = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed" +
    (failed.length ? " — FAILED: " + failed.map((r) => r.name).join("; ") : ""));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error("HARNESS ERROR: " + (e && e.stack || e));
  process.exit(2);
});
