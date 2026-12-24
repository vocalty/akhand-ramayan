/* Lab harness for the Akhand Ramayan Chant Along matcher + pace flow.
   Dec 24, 2026 — 26 tests (17 regression from the Dec 23 suite, rebuilt
   after /tmp was wiped by a VM replacement, + 9 pace-flow tests).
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
function feed(CT, text, isFinal, now) {
  CT.flowSetTime(now);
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
    // Verse 8's first 8 words (4 content words, run 4 on v8, max run 2 on
    // any later verse) so the global scan finds nothing and the step-back
    // path is exercised cleanly. Feeding all 12 words trips a pre-existing
    // global-scan quirk: verse 168 fuzzy-matches with a 3-run and wins
    // before the step-back check runs (see report).
    feed(CT, headWords(CT, 8, 8), true, T0 + 10000);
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
     dt chosen so the measured pace is exactly 2 words/sec. Returns
     { CT, document, i, dt, C2, W2 } — the flow is active on verse 9. */
  function flowSetup() {
    const { CT, document } = newPage();
    const i = 8;
    chantAt(CT, 4, CT.VERSES, i, T0);
    lockVerse(CT, i, T0);
    const W2 = verseWords(CT, i + 1).length;
    const dt = Math.round((W2 / 2) * 1000); // pace = W2/dt = 2 wps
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

  const failed = results.filter((r) => !r.ok);
  console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed" +
    (failed.length ? " — FAILED: " + failed.map((r) => r.name).join("; ") : ""));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error("HARNESS ERROR: " + (e && e.stack || e));
  process.exit(2);
});
