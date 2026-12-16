# Ramcharitmanas — Kand datasets (all 7 Kands)

Built Dec 12, 2026; refreshed Dec 16, 2026. Same schema as `../sundarkand.json` (Sundar Kand, 343 verses, already done):
per verse `id, sequence, type, number, sub_number, text_devanagari, meaning_hindi,
meaning_source, transliteration_roman, meaning_english` (+ `doha_label` on multi-verse
doha positions). `number` = the numbered doha group the verse belongs to; opening
shlokas are `number: 0`. Transliteration is programmatic IAST (fallback mapping from
`../build_dataset.py`; `indic-transliteration` unavailable). Hindi meanings are faithful
simple-Hindi paraphrases checked against the source's bhavarth; English meanings are
faithful 1–2 sentence paraphrases. Verse text is Tulsidas (16th c., public domain),
Gita Press-collated; **no verse text was invented anywhere**. App loader: the PWA
fetches `kands/<name>-kand.json` for Bal/Ayodhya/Aranya/Kishkindha/Lanka/Uttar and
`../sundarkand.json` for Sundar Kand; a file marked PARTIAL below must not be treated as
a complete Kand — Chant Along's forward window assumes contiguous verses. (A
byte-identical copy of `sundarkand.json` also sits in this folder; the root file is
the one the app fetches — do not edit one copy without the other.)

## Status at a glance

| Kand | File | Verses | Dohas | Status |
|---|---|---|---|---|
| Bal Kand | `bal-kand.json` | 1,955 | 361 | **Complete** |
| Ayodhya Kand | `ayodhya-kand.json` | 1,649 | 326 | **Complete** (merged Dec 12, 2026 — see below) |
| Aranya Kand | `aranya-kand.json` | 356 | 46 | **Complete** |
| Kishkindha Kand | `kishkindha-kand.json` | 193 | 30 | **Complete** |
| Sundar Kand | `../sundarkand.json` | 343 | 60 | **Complete** (pre-existing) |
| Lanka Kand | `lanka-kand.json` | 803 | 121 | **Complete** (merged Dec 12, 2026 — see below) |
| Uttar Kand | `uttar-kand.json` | 874 | 130 | **Complete** (merged from parts) |

Delivered total (other 6 Kands): **5,830 verses in final files** (Bal 1,955 +
Ayodhya 1,649 + Aranya 356 + Kishkindha 193 + Lanka 803 + Uttar 874). Whole book
(all 7 Kands): 5,830 + Sundar 343 = **6,173 verses** by this build's unit counting
(the usual ~10,900 figure counts chhand lines and other units differently — see
per-Kand caveats; the per-doha-group coverage below is what matters: every doha
position in every Kand is present, none missing). Verified by
`bash scripts/validate.sh` from the repo root: "TOTAL: 6173 verses across 7 files".
(An earlier version of this file said 5,218 / 5,561 — that arithmetic was wrong;
the per-Kand counts above are the correct ones.)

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

### Ayodhya Kand — COMPLETE (merged Dec 12, 2026)
- `ayodhya-kand.json` (2.1 MB), working files `ayodhya-kand.tsv`,
  `build_merge_ayodhya_lanka.py`. Merged from `ayodhya-part1.tsv` (dohas 0–33,
  171 verses) + 10 slices in `slices/ayodhya-*.tsv` (dohas 34–163 and 193–326)
  + `ayodhya-part2.tsv` (dohas 164–192, 146 verses; placeholder IDs AK-901…
  renumbered on merge). Old part JSONs kept as history; the merged file is
  the source of truth.
- **1,649 verses: chaupai 1,306, doha 313, soratha 14, chhand 13, shloka 3.
  Doha positions 0–326, all present, none missing. IDs AK-001…AK-1649.**
  Groups closing with chhand + soratha: 25, 50, 75, 100, 126, 151, 176, 201,
  226, 251, 276, 301, 326. No colophon verse (sources close with a prose iti
  statement after soratha 326).
- Merge normalisation (text untouched): soratha-after-chhand sub_number set to
  the sequential position in the group (6) — groups 25, 50, 75, 151, 226, 251
  changed from 1 to 6; groups 100, 126, 176, 201, 276, 301, 326 already used 6
  (majority + part-2 precedent). Trailing empty 7th column in part 1 and slice
  144–163 dropped.
- Slice sources: tulsiramayan.com episode pages (primary, dohas 34–163),
  old.ancientknowledge.in parts 27–49 (primary, 164–192 and 193–326),
  cross-checks dharmagya.app, IIT Kanpur Heritage RCM/2.N, divyachadhava,
  ramayana.com, GRETIL, vedapath.app, livepanditji, hindifiles. Part 1/2
  sources as before (ramcharit.in primary for 1–33; ancientknowledge +
  hindi-kavita for 164–192).
- Verification: JSON parses; IDs unique/sequential AK-001…AK-1649; no empty
  fields, no U+FFFD, no duplicate texts; every doha group 1–326 has exactly
  one closer. **13 spot-checks vs a second source, all verbatim** (Dec 12,
  2026): doha 33, chaupai 34.1, doha 63, chaupai 64.1, chaupai 107.3 (+ doha
  107), doha 119 (+ chaupai 119.1 "देअहि", 119.3 "जौं पे"), doha 123, chaupai
  163.3, chaupai 192.3, chhand 326, soratha 326 — checked against IIT Kanpur
  Heritage, vedapath.app, tulsiramayan.com, thevyasa.in (Gita Press scans),
  ancientknowledge.in, Manas Piyush (archive.org).
- **Caveats (recorded in the JSON `unverified`):** total 1,649 vs
  ramayana.com's 1,647 — 2-verse counting-convention difference (cf. Uttar
  874 vs 872), not missing text. Doha 33 variant: tulsiramayan reads
  "होत प्रातु मुनिबेष धरि"; part 1's "होत प्रात" kept — confirmed by IITK,
  vedapath, anantasatsang. Residual orthographic risks flagged by slice
  builders: dohas 154–157 (1925 edition, normalised to Gita Press), doha 280
  (tulsiramayan-only in its slice), dohas 288–291 chaupais 1–3 (from IAST),
  274.1 "प्रनामु", 151.1 "मुकुटु", 307.1 "अमिअँ" (Gita Press print scans vs
  five digital sources reading "अमिअ"). Proofread vs printed Gita Press
  before production use.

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

### Lanka Kand — COMPLETE (merged Dec 12, 2026)
- `lanka-kand.json` (1018 KB), working files `lanka-kand.tsv`,
  `build_merge_ayodhya_lanka.py`. Merged from `raw_lanka.tsv` (dohas 0–30,
  185 verses) + 5 slices in `slices/lanka-*.tsv` (dohas 31–121). The old
  prefix-only JSON was overwritten by the merged file (same name, same IDs
  LK-001…LK-185 for the prefix, extended to LK-803).
- **803 verses: chaupai 570, doha 150, soratha 9, chhand 71, shloka 3. Doha
  positions 0–121, all present, none missing. IDs LK-001…LK-803.**
  Double doha positions: 11, 12, 13, 15, 17 (क/ख), 16 (doha क + soratha ख),
  22, 31, 32, 34, 35, 38, 48, 60, 74, 101, 109, 114, 117, 119, 120, 121 (क/ख);
  23 has SIX entries (क–छ); 33 (soratha क/ख); 80 has three (क/ख/ग); 116 has
  four (क–घ); 118 has three (क/ख/ग). Groups 101, 111, 113, 115 are
  chhand-only. No colophon verse (source ends with prose: मासपारायण marker +
  Sanskrit iti line).
- Merge normalisation (text untouched): chhand sub_number recomputed to the
  sequential position within its group (prefix convention: chhand 41 = sub 5,
  49 = sub 6). The new slices had numbered chhands 1, 2, … among themselves;
  34 chhand subs changed (groups 71, 78, 79, 81, 82–100, 102–104, 106, 107,
  109, 121); chhand-only groups 101/111/113/115 unaffected.
- Slice sources: ramcharit.in Lanka (primary, lines 1399–6171, read end-to-end)
  with tulsiramayan.com, IIT Kanpur Heritage RCM/6.N, vedapath.app,
  Pustak.org (Gita Press), thevyasa.in, anantasatsang.org, divyachadhava,
  hindifiles, naamjapsathi, GRETIL, livepanditji, occultguide as cross-checks.
  (Groups 83–90 rest on vedapath/tulsiramayan/ITRANS/occultguide after a
  ramcharit.in 429; chaupais 48.2, 48.3, 49.1–49.5 are tulsiramayan-only in
  their checks — recorded in the JSON `unverified`.)
- Verification: JSON parses; IDs unique/sequential LK-001…LK-803; no empty
  fields, no U+FFFD, no duplicate texts; every doha group 1–121 has ≥1 closer.
  **14 spot-checks vs a second source, all verbatim** (Dec 12, 2026): doha 30,
  chaupai 31.1, doha 50, chaupai 51.1, doha 70, chaupai 71.1, chhand 86, doha
  86, chhand 101, dohas 101क/101ख, chaupai 103.3, doha 121क, doha 121ख, and
  all six entries of doha 23 (क–छ) — checked against IIT Kanpur Heritage,
  vedapath.app, tulsiramayan.com, thevyasa.in (Gita Press scans),
  ancientknowledge.in, ramcharit.in, shriramcharitmanas.in.
- **Caveats (recorded in the JSON `unverified`):** total 803 vs
  ramayana.com's ~800 — small counting-convention difference (naamjapsathi
  states 802); divyachadhava/anantasatsang's "273 verses" is a different
  counting and is not used. Minor orthographic variants between editions
  exist throughout (e.g. तरहिं/तरिहिं, माया बस/माया बल); majority Gita Press
  reading kept. Proofread vs printed Gita Press before production use.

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
1. **Nothing missing — all 7 Kands are complete** (Dec 12, 2026): every doha
   position in every Kand is present. Bal 1,955 (361), Ayodhya 1,649 (326),
   Aranya 356 (46), Kishkindha 193 (30), Sundar 343 (60), Lanka 803 (121),
   Uttar 874 (130) — 6,173 verses by this build's unit counting.
2. **Proofread pass** (recommended before production TTS/listening): printed
   Gita Press vs these files, especially chandrabindu placement; resolve the
   Bal (1,955 vs 1,951/1,947), Ayodhya (1,649 vs 1,647), Lanka (803 vs ~800)
   and Uttar (874 vs 872) count differences with a per-verse diff vs a second
   complete text; re-read the slice-flagged Ayodhya stretches (dohas 154–157,
   280, 288–291) and Lanka stretches (48.2–49.5, groups 83–90).
3. **App wiring: done.** All seven Kand files are in this repo
   (`kands/*.json` plus root `sundarkand.json`), the PWA Kand loader
   fetches them at startup, and Chant Along works for all Kands (live
   since Dec 12, 2026, commit `84b809b`). Note: the deploy root stays
   flat; `kands/*.json` are fetched at startup.
4. **Sundarkand audio / Chant Along:** audio is parked in favour of
   Chant Along (Dec 12, 2026) — see the root README and
   `~/workspace/ramayan-production/README.md`.
