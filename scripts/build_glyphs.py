"""Turns the wordmark fonts into outlines, so a name becomes real SVG shapes
that can be reshaped and downloaded. Writes lib/wordmark-glyphs.json.

    python scripts/build_glyphs.py   (needs fonttools, brotli, uharfbuzz)
"""

import io
import json
import string
from pathlib import Path

import uharfbuzz as hb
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
    ("sora", "sora", 700),
    ("figtree", "figtree", 800),
    ("manrope", "manrope", 800),
    ("bricolage", "bricolage-grotesque", 800),
    ("spaceGrotesk", "space-grotesk", 700),
    ("unbounded", "unbounded", 700),
]


def r(value: float) -> int:
    return round(value)


out = {}
for key, file, weight in PICKS:
    font = TTFont(FONTS / f"{file}.woff2")
    if "fvar" in font:
        limits = {}
        for axis in font["fvar"].axes:
            if axis.axisTag == "wght":
                limits["wght"] = weight
            else:
                limits[axis.axisTag] = axis.defaultValue
        font = instancer.instantiateVariableFont(font, limits)
    buffer = io.BytesIO()
    font.save(buffer)
    blob = hb.Blob(buffer.getvalue())
    hbfont = hb.Font(hb.Face(blob))
    upem = font["head"].unitsPerEm
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()

    def shape(text: str) -> list[int]:
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(hbfont, buf, {"kern": True})
        return [p.x_advance for p in buf.glyph_positions]

    letters = {}
    bounds = {}
    for char in string.ascii_lowercase:
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs, ntos=lambda v: str(r(v)))
        # Flip so y grows downward, as SVG does.
        glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
        bp = BoundsPen(glyphs)
        glyphs[name].draw(bp)
        letters[char] = {"d": pen.getCommands(), "w": r(glyphs[name].width)}
        bounds[char] = [r(v) for v in bp.bounds]
    kerning = {}
    for a in string.ascii_lowercase:
        for b in string.ascii_lowercase:
            # The change the pair makes to the first letter's own advance.
            gap = shape(a + b)[0] - shape(a)[0]
            if gap:
                kerning[a + b] = r(gap)
    xheight = bounds["x"][3]
    out[key] = {
        "upem": upem,
        "xHeight": xheight,
        "ascender": bounds["l"][3],
        "descender": bounds["p"][1],
        "stem": bounds["l"][2] - bounds["l"][0],
        "lBounds": bounds["l"],
        "oBounds": bounds["o"],
        "bounds": bounds,
        "glyphs": letters,
        "kerning": kerning,
    }
    print(key, "xh", xheight, "stem", out[key]["stem"], "kern pairs", len(kerning))

(ROOT / "lib" / "wordmark-glyphs.json").write_text(json.dumps(out, separators=(",", ":")))
print("bytes", (ROOT / "lib" / "wordmark-glyphs.json").stat().st_size)
