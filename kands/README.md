# Ramcharitmanas — Kand datasets (other 6 Kands)

Built Dec 12, 2026. Same schema as `../sundarkand.json` (Sundar Kand, 343 verses, already done):
per verse `id, sequence, type, number, sub_number, text_devanagari, meaning_hindi,
meaning_source, transliteration_roman, meaning_english` (+ `doha_label` on multi-verse
doha positions). `number` = the numbered doha group the verse belongs to; opening
shlokas are `number: 0`. Transliteration is programmatic IAST (fallback mapping from
`../build_dataset.py`; `indic-transliteration` unavailable). Hindi meanings are faithful
simple-Hindi paraphrases checked against the source's bhavarth; English meanings are
faithful 1–2 sentence paraphrases. Verse text is Tulsidas (16th c., public domain),
Gita Press-collated; **no verse text was invented anywhere**. App loader: the PWA
fetches `kands/<name>-kand.json`; a file marked PARTIAL below must not be treated as
a complete Kand — Chant Along's forward window assumes contiguous verses.

## Status at a glance

| Kand | File | Verses | Dohas | Status |
|---|---|---|---|---|
| Bal Kand | `bal-kand.json` | 1,955 | 361 | **Complete** |
| Ayodhya Kand | `ayodhya-kand-part1.json` + `ayodhya-kand-part2.json` | 171 + 146 = 317 | 33 + 29 | **Partial — large gaps** (see below). No merged `ayodhya-kand.json` yet. |
| Aranya Kand | `aranya-kand.json` | 356 | 46 | **Complete** |
| Kishkindha Kand | `kishkindha-kand.json` | 193 | 30 | **Complete** |
| Sundar Kand | `../sundarkand.json` | 343 | 60 | **Complete** (pre-existing) |
| Lanka Kand | `lanka-kand.json` | 185 | 30 of 121 | **Partial prefix** (dohas 1–30) |
| Uttar Kand | `uttar-kand.json` | 874 | 130 | **Complete** (merged from parts) |

Delivered total (other 6 Kands): 3,879 verses in final files + 317 in Ayodhya parts =
4,196 verses. Whole book (all 7 Kands) once finished: ~10,900 verses by the usual
counting (this build's unit counting gives ~10,500–11,000 depending on chhand/doha
conventions — see per-Kand caveats).

## Per-Kand detail

### Bal Kand — COMPLETE
- `bal-kand.json` (2.67 MB), working files `bal-kand.tsv`, `build_bal_kand.py`.
- 1,955 verses: chaupai 1,492, doha 359, chhand 61, soratha 36, shloka 7. Doha
  positions 0–361, all present, no gaps. IDs BK-001…BK-1955.
- Primary: ramcharit.in Bal Kand with meaning (15,179 lines read end-to-end).
  Cross-checks: ramayanpath.com, ramayana.com, bhaktibhavna.space.
- Verification: JSON parses; IDs unique/sequential; no empty fields, no U+FFFD,
  no duplicate texts; 10/10 spot-checks passed. Audit repaired 32 missing verses
  in 7 blocks + 4 misnumberings found during the build.
- **Caveat (unresolved, recorded in the JSON `unverified`):** cross-check sites
  state 1,951 (ramayanpath) and 1,947 (ramayana.com) verses vs 1,955 here — most
  likely a counting-convention difference (chhand lines / opening mangalacharan),
  not missing text; a full per-verse diff vs a second complete text has not been
  done. Proofread vs printed Gita Press before production use, as with Sundarkand.

### Ayodhya Kand — PARTIAL (dohas 1–33 and 164–192 only)
- Parts: `ayodhya-kand-part1.json` (171 verses, dohas 1–33, AK-001…AK-171) and
  `ayodhya-kand-part2.json` (146 verses, dohas 164–192, placeholder IDs AK-901…;
  renumber on merge). No merged `ayodhya-kand.json` — the gaps are too large to
  ship as one file.
- **Missing: doha positions 34–163 (~650 verses) and 193–326 (~700 verses).**
  Expected whole-Kand total: 326 dohas, ~1,647 verses (ramayana.com).
- Why: the first full-Kand attempt hit the output cap; the slice retry found the
  primary source (ramcharit.in Ayodhya) is truncated at doha 33 and divyachadhava
  ends at doha 48. Continuation route (documented in `AYODHYA-PART1-NOTES.md`):
  tulsiramayan.com episode pages as primary for doha 34+, with
  divyachadhava / dharmagya (complete Kand, IAST) / IIT Kanpur Heritage as
  cross-checks; ancientknowledge.in parts cover 164+ (used for part 2).
- Part 1 sources: ramcharit.in (primary), divyachadhava, dharmagya, ramayana.com,
  IITK RCM/2.34. Part 2 sources: old.ancientknowledge.in parts 27–30 (primary),
  hindi-kavita.com, dharmagya.app. Both parts verified: JSON parses, IDs unique,
  no empty fields, 10 spot-checks each.

### Aranya Kand — COMPLETE
- `aranya-kand.json` (458 KB), working files `raw_ark.tsv`, `build_ark.py`.
- 356 verses: chaupai 256, chhand 40, doha 50, soratha 8, shloka 2. 46 doha
  positions; 11 double-doha positions. IDs ARK-001…ARK-356.
- Primary: ramcharit.in Aranya (full read). Cross-checks: dharmagya.app,
  divyachadhava.com, GRETIL/sanskritdocuments.org (manas3_i.itx), IIT Kanpur.
  Doha 10 kept as "धीर धरि" per primary + Gita Press attribution (variant
  "धीर धीर" recorded in notes).
- Verification: JSON parses; IDs unique/sequential; no empty fields, no `�`;
  10 spot-checks passed. `unverified: []`.

### Kishkindha Kand — COMPLETE
- `kishkindha-kand.json` (257 KB), working files `kishkindha-raw.tsv`,
  `build_kishkindha.py`, notes `KISHKINDHA-NOTES.md`.
- 193 verses: chaupai 154, doha 31, soratha 3, chhand 3, shloka 2. 30 doha
  positions; doubles at 15 (क/ख) and 30 (doha 30क + soratha 30ख). IDs
  KK-001…KK-193. Count matches NaamJapSathi's stated "193 छंद".
- Primary: ramcharit.in Kishkindha (lines 0–1477). Cross-checks: IIT Kanpur
  Heritage RCM 4.1–4.30, Tulsiramayan.com, Pustak.org (Gita Press).
- Verification: JSON parses; IDs unique/sequential; no empty fields; 10+
  spot-checks verbatim vs source. Encoding-corrupted lines resolved against a
  second source (full list in notes). `unverified: []`. Colophon excluded
  by design.

### Lanka Kand — PARTIAL PREFIX (dohas 1–30 of 121)
- `lanka-kand.json` (230 KB), working files `raw_lanka.tsv`, `build_lanka.py`,
  notes `LANKA-KAND-NOTES.md`.
- 185 verses: chaupai 137, doha 40, soratha 5, shloka 3. IDs LK-001…LK-185.
  `total_dohas: 30` counts only the delivered prefix; the numbering note says so.
  Structure found: doubles at 11, 12, 13, 15, 17, 22; 16 = doha क + soratha ख;
  doha 23 has SIX entries (क–छ, corrected from the primary's 23च).
- **Missing: doha positions 31–121, ~615 verses** (expected whole-Kand total
  ~800 verses / 121 dohas, ramayana.com). Continuation: same primary source
  (ramcharit.in lines 1399–6171), append to `raw_lanka.tsv`, update asserts in
  `build_lanka.py`, re-run. Known doubles ahead are listed in the notes.
- Primary: ramcharit.in Lanka (lines 0–1399). Cross-checks: tulsiramayan.com,
  IIT Kanpur, Pustak.org, vedapath.app, divyachadhava.com, anantasatsang.org,
  thevyasa.in, hinduhistory.in. 10+ spot-checks vs a second source.
  `unverified` records a conflicting "273 verses" figure (not used) and minor
  orthographic variants.

### Uttar Kand — COMPLETE (merged)
- `uttar-kand.json` (1.07 MB), merged from `uttar-kand-part1.json` (393 verses,
  dohas 1–65, UK-001…UK-393) + `uttar-kand-part2.json` (481 verses, dohas 66–130,
  placeholder UK-501… renumbered to UK-394… on merge).
- 874 verses: chaupai 596, doha 206, chhand 48, soratha 17, shloka 7. Doha
  groups 1–130 all present, none missing. IDs UK-001…UK-874, 0 empty fields,
  0 duplicate ids/texts (verified by the merge script).
- Part 1 sources: divyachadhava.com (opening–doha 45), ramcharit.in (46–65),
  ramayana.com (totals). Part 2 sources: ramcharit.in (full read, lines
  0–10297), tulsiramayan episode 12, divyachadhava, dharmagya, GRETIL,
  indike.org. 10 spot-checks per part passed.
- **Caveat:** ramayana.com states 872 verses vs 874 here — 2-verse
  counting-convention difference, unresolved, recorded in the JSON
  `numbering_note`. Part 1 notes one corrected batch: an early G36–G45 batch
  written from memory was caught, deleted, and rebuilt from source.

## What remains to finish the book
1. **Ayodhya Kand:** dohas 34–163 (~650 verses) and 193–326 (~700 verses), then
   merge parts 1+2+new into `ayodhya-kand.json` with renumbered IDs.
   Route: tulsiramayan.com episode pages (primary, doha 34+), ancientknowledge.in
   (164+), dharmagya/IITK cross-checks. Work in doha-range slices (≤~30 doha
   positions per run) — full-Kand single runs hit the output cap twice.
2. **Lanka Kand:** dohas 31–121 (~615 verses) via ramcharit.in lines 1399–6171,
   appended to the existing TSV/build script.
3. **Proofread pass** (recommended before production TTS/listening): printed
   Gita Press vs these files, especially chandrabindu placement; resolve the
   Bal (1,955 vs 1,951/1,947) and Uttar (874 vs 872) count differences with a
   per-verse diff vs a second complete text.
4. **App wiring:** the PWA Kand loader already fetches `kands/*.json` with a
   graceful fallback; once Ayodhya/Lanka are complete, upload the six files
   alongside `sundarkand.json` (static files, upload once) and the Kands list
   will work end-to-end. Do not ship the Ayodhya part files as a complete Kand.
