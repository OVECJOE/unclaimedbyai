/**
 * Wordmark logos. A name is set as real letter shapes (outlines taken from a
 * font, see scripts/build_glyphs.py) and one letter is rebuilt as a small
 * symbol: a person-shaped i, a record-like o, an open u. That symbol also
 * becomes the app icon. Everything is flat colour, and the result is plain SVG
 * data so it can be shown and downloaded as the same drawing.
 *
 * The folder, in the order a logo is made:
 *   fonts, colour, drawing  the raw material
 *   concepts/               the symbols a name can carry
 *   design, edits           what a person or a model may choose, and its checks
 *   choose                  every decision about one logo
 *   set-word, arrange       the name set in type, then laid out
 *   build                   a logo, whole
 *   compose, place          drawn as a lockup, an icon or a favicon, then as SVG
 */

export { FONT_KEYS, type FontKey } from "@/lib/wordmark/fonts"
export {
  PALETTES,
  colour,
  contrast,
  type Palette,
  type Tone,
} from "@/lib/wordmark/colour"
export type { El, Placed } from "@/lib/wordmark/drawing"
export {
  CASES,
  CRAFTS,
  FRAMES,
  LAYOUTS,
  type Art,
  type Case,
  type Craft,
  type Design,
  type Frame,
  type Layout,
} from "@/lib/wordmark/design"
export {
  TOUCH_GRID,
  restyle,
  type ShapeEdit,
  type Touch,
} from "@/lib/wordmark/edits"
export { logo, type Logo } from "@/lib/wordmark/build"
export {
  FAVICON_PIXELS,
  compose,
  toSvg,
  svgBody,
  type Composed,
  type Kind,
} from "@/lib/wordmark/compose"
export { seedFor } from "@/lib/wordmark/util"
export {
  CONCEPTS,
  MADE_IDS,
  SYMBOL_IDS,
  conceptFor,
  drawConcept,
  mentioned,
} from "@/lib/wordmark/concepts"
