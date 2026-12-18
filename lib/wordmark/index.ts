/**
 * Logos. A name's mark is drawn by an image model (see the API's
 * logo_art service) and kept as plain path data; here the name is set as
 * real letter shapes (outlines taken from a font, see
 * scripts/build_glyphs.py) beside it. Everything is flat colour, and the
 * result is plain SVG data so it can be shown and downloaded as the same
 * drawing. A name with no drawn mark has no logo.
 *
 * The folder, in the order a logo is made:
 *   fonts, colour, drawing  the raw material
 *   design, edits           what a design holds, and its checks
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
  LAYOUTS,
  artEls,
  usable,
  type Art,
  type Case,
  type Design,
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
  compose,
  toSvg,
  svgBody,
  type Composed,
  type Kind,
} from "@/lib/wordmark/compose"
