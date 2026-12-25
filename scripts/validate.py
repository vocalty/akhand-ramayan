#!/usr/bin/env python3
"""Validate the Akhand Ramayan repo — same checks in CI and locally.

Run:  python3 scripts/validate.py        (or: bash scripts/validate.sh)
Exit: 0 = all hard checks pass (warnings allowed), 1 = a hard check failed.

Hard checks (fail the run):
  * Every JSON in sundarkand.json + kands/*.json parses.
  * Each Kand file is a dict with a non-empty `verses` list.
  * `total_verses` == len(verses); `counts_by_type` == actual type counts.
  * Every verse: unique `id`, numeric suffix of `id` == `sequence`,
    `sequence` == position (1..N), `type` in the allowed set, and the
    required text fields non-empty (text_devanagari, meaning_hindi,
    transliteration_roman, meaning_english).
  * `node --check` passes on sw.js and on the inline <script> in index.html.
  * Every core file referenced by index.html / manifest.webmanifest / sw.js
    exists (index.html, sw.js, manifest.webmanifest, sundarkand.json, icons).
  * manifest.webmanifest parses as JSON.

Warnings (reported, do NOT fail the run — they are known, tracked gaps):
  * A Kand file listed in index.html is missing (Ayodhya: not built yet).
    The app shows a graceful "data not added yet" toast for those Kands.
  * An audio file referenced by the app is missing (no chapter audio has
    been generated yet — audio is parked; the app handles a missing audio
    URL gracefully and Listen stays a silent simulation).
  * A Kand file's `unverified` notes (e.g. Lanka is a prefix only,
    Bal verse-count differs across sources by counting convention).
  * Duplicate Devanagari text inside one Kand file.

No external dependencies, no secrets, stdlib only.
"""

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent

ALLOWED_TYPES = {"shloka", "chaupai", "doha", "soratha", "chhand"}
REQUIRED_VERSE_FIELDS = (
    "text_devanagari",
    "meaning_hindi",
    "transliteration_roman",
    "meaning_english",
)
# Core files: the app cannot launch without these — missing = hard fail.
CORE_REFS = {
    "index.html",
    "sw.js",
    "manifest.webmanifest",
    "sundarkand.json",
    "icon-192.png",
    "icon-512.png",
    "icon-maskable-512.png",
    "icon.svg",
    "apple-touch-icon.png",
    "favicon-32.png",
}

errors: list[str] = []
warnings: list[str] = []
verse_totals: dict[str, int] = {}


def fail(msg: str) -> None:
    errors.append(msg)


def warn(msg: str) -> None:
    warnings.append(msg)


def check_kand(path: Path) -> None:
    """Validate one Kand JSON file; record its verse count."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        fail(f"{path}: does not parse as JSON: {exc}")
        return
    if not isinstance(data, dict) or not isinstance(data.get("verses"), list):
        fail(f"{path}: expected an object with a non-empty 'verses' list")
        return
    verses = data["verses"]
    if not verses:
        fail(f"{path}: 'verses' list is empty")
        return
    verse_totals[path.name] = len(verses)

    if data.get("total_verses") != len(verses):
        fail(
            f"{path}: total_verses={data.get('total_verses')} "
            f"but verses has {len(verses)} entries"
        )
    actual_counts = dict(Counter(v.get("type") for v in verses))
    if data.get("counts_by_type") != actual_counts:
        fail(
            f"{path}: counts_by_type={data.get('counts_by_type')} "
            f"but actual type counts are {actual_counts}"
        )

    seen_ids: set[str] = set()
    prefixes: set[str] = set()
    seen_texts: set[str] = set()
    for i, verse in enumerate(verses, start=1):
        vid = verse.get("id", "")
        if not isinstance(vid, str) or not vid:
            fail(f"{path} verse #{i}: missing id")
            continue
        if vid in seen_ids:
            fail(f"{path}: duplicate id {vid}")
        seen_ids.add(vid)
        m = re.fullmatch(r"([A-Za-z]+)-(\d+)", vid)
        if not m:
            fail(f"{path}: id {vid} is not <PREFIX>-<number>")
        else:
            prefixes.add(m.group(1))
            if int(m.group(2)) != verse.get("sequence"):
                fail(
                    f"{path}: id {vid} number does not match "
                    f"sequence {verse.get('sequence')}"
                )
        if verse.get("sequence") != i:
            fail(f"{path}: {vid} has sequence {verse.get('sequence')} "
                 f"but sits at position {i}")
        if verse.get("type") not in ALLOWED_TYPES:
            fail(f"{path}: {vid} has unexpected type {verse.get('type')!r}")
        for field in REQUIRED_VERSE_FIELDS:
            if not str(verse.get(field, "")).strip():
                fail(f"{path}: {vid} has an empty required field {field!r}")
        text = verse.get("text_devanagari", "")
        if text in seen_texts:
            warn(f"{path}: duplicate Devanagari text in {vid}")
        seen_texts.add(text)
    if len(prefixes) > 1:
        fail(f"{path}: mixed id prefixes {sorted(prefixes)}")
    for note in data.get("unverified") or []:
        warn(f"{path}: unverified note — {note}")


AUDIO_EXTS = {".mp3", ".m4a", ".wav", ".ogg", ".aac"}


def local_refs(text: str) -> set[str]:
    """All ./-relative local file references in a text file."""
    refs = set()
    for raw in re.findall(r'"(\./[^"]+)"', text):
        clean = unquote(raw[2:].split("?")[0].split("#")[0])
        if clean and clean != "./":
            refs.add(clean)
    for raw in re.findall(r"'(\./[^']+)'", text):
        clean = unquote(raw[2:].split("?")[0].split("#")[0])
        if clean and clean != "./":
            refs.add(clean)
    return refs


def check_references() -> None:
    """Core referenced files must exist; missing Kand files are warnings."""
    refs: set[str] = set()
    for name in ("index.html", "manifest.webmanifest", "sw.js"):
        path = ROOT / name
        if not path.exists():
            fail(f"missing core file: {name}")
            continue
        refs |= local_refs(path.read_text(encoding="utf-8"))
    try:
        json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        fail(f"manifest.webmanifest: does not parse as JSON: {exc}")
    for ref in sorted(refs):
        target = ROOT / ref
        if target.exists():
            continue
        if ref.startswith("kands/"):
            warn(f"referenced Kand file not in repo yet (pending dataset): {ref}")
        elif Path(ref).suffix.lower() in AUDIO_EXTS:
            warn(f"referenced audio file not in repo yet (audio not generated): {ref}")
        elif ref in CORE_REFS:
            fail(f"missing core referenced file: {ref}")
        else:
            fail(f"missing referenced file: {ref}")


def check_js() -> None:
    """node --check on sw.js and on the inline script in index.html."""
    for path in (ROOT / "sw.js",):
        result = subprocess.run(
            ["node", "--check", str(path)], capture_output=True, text=True
        )
        if result.returncode != 0:
            fail(f"{path.name}: node --check failed: {result.stderr.strip()}")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    scripts = re.findall(r"<script>(.*?)</script>", html, re.S)
    if not scripts:
        fail("index.html: no inline <script> found")
        return
    tmp = ROOT / ".validate-inline.js"
    try:
        tmp.write_text(scripts[0], encoding="utf-8")
        result = subprocess.run(
            ["node", "--check", str(tmp)], capture_output=True, text=True
        )
        if result.returncode != 0:
            fail(f"index.html inline script: node --check failed: "
                 f"{result.stderr.strip()}")
    finally:
        tmp.unlink(missing_ok=True)


def check_headers() -> None:
    """_headers must serve the app shell no-cache (Dec 24, 2026 rule:
    a refresh must always pick up the new version from the backend).
    Kand JSONs / audio are deliberately NOT listed — they stay cached
    for offline listening (see sw.js)."""
    path = ROOT / "_headers"
    if not path.exists():
        fail("missing _headers: the app shell must be served no-cache")
        return
    text = path.read_text(encoding="utf-8")
    blocks = [
        b.strip()
        for b in re.split(r"\n\s*\n", text)
        if b.strip() and not b.strip().startswith("#")
    ]
    rules: dict[str, dict[str, str]] = {}
    for b in blocks:
        lines = [ln.strip() for ln in b.splitlines() if ln.strip()]
        url = lines[0]
        for ln in lines[1:]:
            m = re.match(r"([^:]+):\s*(.+)$", ln)
            if m:
                rules.setdefault(url, {})[m.group(1)] = m.group(2)
    for u in ("/", "/index.html", "/sw.js"):
        if rules.get(u, {}).get("Cache-Control") != "no-cache":
            fail(f"_headers: {u} must have exactly 'Cache-Control: no-cache'")
    cache_urls = [u for u, h in rules.items() if "Cache-Control" in h]
    if len(cache_urls) != 3:
        fail(f"_headers: Cache-Control must be set on exactly the 3 shell "
             f"paths, got {cache_urls}")
    for ln in text.splitlines():
        if ln.strip().startswith("#"):
            continue
        if "no-store" in ln:
            fail("_headers: must not use no-store (no-cache already "
                 "guarantees freshness)")


def main() -> int:
    kand_files = sorted((ROOT / "kands").glob("*.json")) if (ROOT / "kands").exists() else []
    if (ROOT / "sundarkand.json").exists():
        kand_files.append(ROOT / "sundarkand.json")
    if not kand_files:
        fail("no Kand JSON files found (sundarkand.json + kands/*.json)")
    for path in kand_files:
        check_kand(path)
    check_references()
    check_headers()
    check_js()

    total = sum(verse_totals.values())
    print("== Kand verse counts ==")
    for name in sorted(verse_totals):
        print(f"  {name}: {verse_totals[name]} verses")
    print(f"  TOTAL: {total} verses across {len(verse_totals)} files")
    if warnings:
        print(f"\n== Warnings ({len(warnings)}) — do not fail the run ==")
        for w in warnings:
            print(f"  WARN: {w}")
    if errors:
        print(f"\n== Errors ({len(errors)}) ==")
        for e in errors:
            print(f"  FAIL: {e}")
        print("\nVALIDATION FAILED")
        return 1
    print("\nVALIDATION PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
