#!/usr/bin/env python3
"""
Pre-generate high-quality native Korean neural MP3 audio (female/male voices)
for all Vitamin Korean 1+2 vocabulary, dialogues, roleplay lines, and TOPIK listening tracks.

Usage:
  pip install edge-tts
  python3 scripts/generate-audio.py

Voices:
  female -> ko-KR-SunHiNeural  (Chiikawa / Hachiware / female speakers)
  male   -> ko-KR-InJoonNeural (Usagi / Minho / Teacher Jeong / male speakers)
"""

import asyncio
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.json"

VOICES = {
    "female": "ko-KR-SunHiNeural",
    "male": "ko-KR-InJoonNeural",
}


def clean_korean(text: str) -> str:
    s = re.sub(r"\[.*?\]", "", text or "")
    s = re.sub(r"\(.*?\)", "", s)
    s = s.replace("/", ", ").strip()
    return s


def make_key(text: str, gender: str) -> str:
    return f"{gender}:{clean_korean(text)}"


def make_filename(key: str) -> str:
    digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
    return f"{digest}.mp3"


def collect_items() -> list[tuple[str, str]]:
    items: dict[str, tuple[str, str]] = {}

    def add(text: str, gender: str = "female"):
        c = clean_korean(text)
        if not c or not re.search(r"[가-힣]", c):
            return
        k = make_key(c, gender)
        items[k] = (c, gender)

    # Parse book1.ts and book2.ts JSON arrays
    for fname in ("book1.ts", "book2.ts"):
        raw = (ROOT / "src" / "data" / fname).read_text(encoding="utf-8")
        arr = json.loads(raw[raw.index("= [") + 2 : raw.rindex("]") + 1])
        for u in arr:
            add(u["output"]["partnerKo"], "male" if u["output"]["partner"] in ("Usagi", "Minho", "민호", "기사님", "의사 선생님", "정하민 선생님") else "female")
            add(u["output"]["targetKo"], "female")
            for v in u["vocab"]:
                add(v["ko"], "female")
            for d in u["dialogue"]:
                g = "male" if d["speaker"] in ("Usagi", "민호", "기사님", "정하민 선생님", "민") else "female"
                add(d["ko"], g)

    # Extract Korean strings from topik40.ts audioDialogue lines
    topik_raw = (ROOT / "src" / "data" / "topik40.ts").read_text(encoding="utf-8")
    for m in re.finditer(r"speaker:\s*'(female|male)',\s*text:\s*'([^']+)'", topik_raw):
        add(m.group(2), m.group(1))

    # Extract key partner lines from roleplay30.ts
    rp_raw = (ROOT / "src" / "data" / "roleplay30.ts").read_text(encoding="utf-8")
    for m in re.finditer(r"partnerKo:\s*'([^']+)'", rp_raw):
        add(m.group(1), "female")

    # Extract all new v3.0 Topic Pack vocabulary Korean headwords (ko-KR-SunHiNeural)
    for tfname in ("topicsBook1.ts", "topicsBook2.ts"):
        tpath = ROOT / "src" / "data" / "topics" / tfname
        if tpath.exists():
            traw = tpath.read_text(encoding="utf-8")
            for m in re.finditer(r"v\(\s*'tp-[^']+'\s*,\s*'([^']+)'", traw):
                add(m.group(1), "female")

    return list(items.values())


async def main():
    try:
        import edge_tts  # type: ignore
    except ImportError:
        print("edge-tts is not installed. Run: pip install edge-tts")
        raise SystemExit(1)

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    existing: dict[str, str] = {}
    if MANIFEST_PATH.exists():
        existing = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))

    items = collect_items()
    print(f"Found {len(items)} unique Korean audio clips to ensure.")

    sem = asyncio.Semaphore(8)
    generated = 0
    failed = 0

    async def process_one(text: str, gender: str):
        nonlocal generated, failed
        key = make_key(text, gender)
        fname = make_filename(key)
        out_path = AUDIO_DIR / fname
        if out_path.exists() and out_path.stat().st_size > 500:
            existing[key] = f"/audio/{fname}"
            return
        async with sem:
            for attempt in range(2):
                try:
                    comm = edge_tts.Communicate(text=text, voice=VOICES[gender])
                    await comm.save(str(out_path))
                    existing[key] = f"/audio/{fname}"
                    generated += 1
                    return
                except Exception:
                    if attempt == 1:
                        failed += 1
                    else:
                        await asyncio.sleep(0.5)

    await asyncio.gather(*(process_one(t, g) for t, g in items))
    MANIFEST_PATH.write_text(
        json.dumps(existing, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Done! Generated {generated} new clips ({failed} failed). Total manifest entries: {len(existing)}")


if __name__ == "__main__":
    asyncio.run(main())
