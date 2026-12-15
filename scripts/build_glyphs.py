"""Turns the wordmark fonts into outlines, so a name becomes real SVG shapes
that can be reshaped and downloaded.

Writes lib/wordmark/glyphs.json.

    python scripts/build_glyphs.py   (needs fonttools, brotli)
"""

import io
import json
import string
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "app" / "fonts" / "wordmark"
# key, file, weight
PICKS = [
    ("outfit", "outfit", 700),
    ("outfitLight", "outfit", 300),
    ("sora", "sora", 700),
    ("figtree", "figtree", 800),
    ("manrope", "manrope", 800),
    ("bricolage", "bricolage-grotesque", 800),
    ("spaceGrotesk", "space-grotesk", 700),
    ("unbounded", "unbounded", 700),
    ("nunito", "nunito", 800),
    ("fredoka", "fredoka", 600),
    ("oswald", "oswald", 600),
    ("bebas", "bebas-neue", 400),
    ("playfair", "playfair-display", 700),
    ("fraunces", "fraunces", 700),
    ("dmSerif", "dm-serif-display", 400),
    ("cormorant", "cormorant-garamond", 600),
    ("instrument", "instrument-serif", 400),
    ("youngSerif", "young-serif", 400),
    ("robotoSlab", "roboto-slab", 700),
    ("jetbrains", "jetbrains-mono", 700),
    ("pacifico", "pacifico", 400),
]
CHARS = string.ascii_lowercase + string.ascii_uppercase


def r(value: float) -> int:
    return round(value)


meta = {}
for key, file, weight in PICKS:
    font = TTFont(FONTS / f"{file}.woff2")
    if "fvar" in font:
        limits = {}
        for axis in font["fvar"].axes:
            limits[axis.axisTag] = (
                weight if axis.axisTag == "wght" else axis.defaultValue
            )
        font = instancer.instantiateVariableFont(font, limits)
    upem = font["head"].unitsPerEm
    scale = 1000 / upem  # every font is stored on a 1000-unit em
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()

    glyph_out, bounds = {}, {}
    # Dotless i and j, so a logo can put its own mark where the dot was.
    extras = {"i0": 0x131, "j0": 0x237}
    for char in list(CHARS) + [k for k, cp in extras.items() if cp in cmap]:
        name = cmap[extras[char]] if char in extras else cmap[ord(char)]
        pen = SVGPathPen(glyphs, ntos=lambda v: str(r(v)))
        # Flip so y grows downward, as SVG does, and scale to 1000 units.
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        bp = BoundsPen(glyphs)
        glyphs[name].draw(bp)
        glyph_out[char] = {"d": pen.getCommands(), "w": r(glyphs[name].width * scale)}
        bounds[char] = [r(v * scale) for v in bp.bounds]
    meta[key] = {
        "upem": 1000,
        "xHeight": bounds["x"][3],
        "capHeight": bounds["H"][3],
        "ascender": bounds["l"][3],
        "descender": bounds["p"][1],
        "stem": bounds["l"][2] - bounds["l"][0],
        "oBounds": bounds["o"],
        "bounds": bounds,
        "glyphs": glyph_out,
    }

target = ROOT / "lib" / "wordmark" / "glyphs.json"
target.write_text(json.dumps(meta, separators=(",", ":")))
print("bytes", target.stat().st_size)
