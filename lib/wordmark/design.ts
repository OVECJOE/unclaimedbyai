import { FONTS } from "@/lib/wordmark/fonts"
import { PALETTES } from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import { drawConcept } from "@/lib/wordmark/concepts"
import {
  validColors,
  validShapes,
  validTouch,
  type ShapeEdit,
  type Touch,
} from "@/lib/wordmark/edits"
import { n } from "@/lib/wordmark/util"

export const LAYOUTS = [
  "inline",
  "stacked",
  "end",
  "badge",
  "plain",
  "letter",
] as const
export const CASES = ["lower", "upper", "title"] as const
export const FRAMES = ["none", "circle", "squircle", "hex", "diamond"] as const
export const CRAFTS = ["dot", "letter", "tint", "none"] as const
export type Craft = (typeof CRAFTS)[number]
export type Layout = (typeof LAYOUTS)[number]
export type Case = (typeof CASES)[number]
export type Frame = (typeof FRAMES)[number]

/** A mark an image model drew: filled shapes cropped to their edges. */
export type Art = {
  v: 1
  box: [number, number, number, number]
  paths: {
    d: string
    tone: "ink" | "accent" | "bg"
    dx?: number
    dy?: number
  }[]
}

/** How a model designed a name's logo, from the menu the web app can draw. */
export type Design = {
  symbol: string
  font: string
  palette: number
  layout?: Layout
  case?: Case
  frame?: Frame
  /** The one custom detail on a plain wordmark. */
  craft?: Craft
  /** A drawn mark, when someone asked for one. It replaces the symbol. */
  art?: Art
  /** The person's own brand colours, in place of the numbered palette. */
  colors?: { bg: string; ink: string; accent: string }
  /** Pixels the person painted on the icon. */
  touch?: Touch
  /** Changes to single shapes of the symbol, by their number in it. */
  shapes?: ShapeEdit[]
}

/** A design read from the server, or null when it is missing or is not
 *  something we can draw. The optional parts are dropped when unknown. */
export function usable(design: Design | null | undefined): Design | null {
  if (!design) return null
  const art = validArt(design.art)
  const ok =
    design.font in FONTS &&
    drawConcept(design.symbol, 1) !== null &&
    Number.isInteger(design.palette) &&
    design.palette >= 0 &&
    design.palette < PALETTES.length
  // A name with only a drawing still gets a typeface and colours.
  if (!ok && !art) return null
  return {
    symbol: ok ? design.symbol : "spark",
    font: ok ? design.font : "outfit",
    palette: ok ? design.palette : 0,
    layout: LAYOUTS.includes(design.layout as Layout)
      ? design.layout
      : undefined,
    case: CASES.includes(design.case as Case) ? design.case : undefined,
    frame: FRAMES.includes(design.frame as Frame) ? design.frame : undefined,
    craft: CRAFTS.includes(design.craft as Craft) ? design.craft : undefined,
    art: art ?? undefined,
    colors: validColors(design.colors),
    touch: validTouch(design.touch),
    shapes: validShapes(design.shapes),
  }
}

const PATH_CHARS = /^[MmLlHhVvCcSsQqTtZz0-9eE+\-., \t\r\n]+$/

/** A drawing from the server, or null when it is not what we expect. Only
 *  path data of known characters is ever drawn. */
export function validArt(art: Art | null | undefined): Art | null {
  if (!art || art.v !== 1 || !Array.isArray(art.paths) || !art.paths.length)
    return null
  const [x0, y0, x1, y1] = art.box ?? []
  if (![x0, y0, x1, y1].every(Number.isFinite) || x1 <= x0 || y1 <= y0)
    return null
  const ok = art.paths.every(
    (p) =>
      typeof p.d === "string" &&
      p.d.length < 80_000 &&
      PATH_CHARS.test(p.d) &&
      (p.tone === "ink" || p.tone === "accent" || p.tone === "bg")
  )
  return ok ? art : null
}

/** The drawing as shapes in the 100-unit box every symbol lives in. */
export function artEls(art: Art): El[] {
  const [x0, y0, x1, y1] = art.box
  const w = x1 - x0
  const h = y1 - y0
  const k = 100 / Math.max(w, h)
  const tx = (100 - w * k) / 2 - x0 * k
  const ty = (100 - h * k) / 2 - y0 * k
  return art.paths.map((p) => ({
    tag: "path",
    d: p.d,
    // The main shapes read as the ink, the accent is for secondary ones: the
    // accent alone can be too pale on the ground.
    fill: p.tone === "accent" ? "ink" : p.tone === "ink" ? "accent" : p.tone,
    transform: `translate(${n(tx)} ${n(ty)}) scale(${Math.round(k * 1e5) / 1e5})${
      p.dx || p.dy ? ` translate(${p.dx ?? 0} ${p.dy ?? 0})` : ""
    }`,
  }))
}
