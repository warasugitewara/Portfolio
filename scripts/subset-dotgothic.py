"""Cuts DotGothic16 down to the characters the site shows.

    uv run --with fonttools --with brotli python scripts/subset-dotgothic.py DotGothic16-Regular.ttf

Run it again after new Japanese text goes into public/data or src/error-text.json: a character that is
missing from the subset is drawn in the body font instead of the pixel font.
src/utils/room.test.ts fails when that happens.
Source: https://github.com/fontworks-fonts/DotGothic16 (SIL OFL 1.1, no Reserved Font Name)
"""
import json
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "src/assets/fonts"

source = sys.argv[1]
wanted = {chr(c) for c in range(0x20, 0x7F)}
for path in [*sorted((ROOT / "public/data").glob("*.json")), ROOT / "src/error-text.json"]:
    # Parsed first, so that \uXXXX escapes count as the character they stand for.
    wanted |= set(json.dumps(json.loads(path.read_text(encoding="utf-8")), ensure_ascii=False))
available = set(map(chr, TTFont(source).getBestCmap()))
chars = "".join(sorted(wanted & available))

subset.main([
    source,
    f"--text={chars}",
    "--flavor=woff2",
    "--layout-features=kern",
    "--no-hinting",
    f"--output-file={FONTS / 'dotgothic16-subset.woff2'}",
])
(FONTS / "dotgothic16-subset.txt").write_text(chars + "\n", encoding="utf-8", newline="\n")
print("characters:", len(chars), "not in the font:", "".join(sorted(wanted - available)).encode("unicode_escape").decode())
