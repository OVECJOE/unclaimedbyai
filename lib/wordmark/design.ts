import { FONTS } from "@/lib/wordmark/fonts"
import { PALETTES } from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import {
  validColors,
  validShapes,
  validTouch,
  type ShapeEdit,
  type Touch,
} from "@/lib/wordmark/edits"
import { n } from "@/lib/wordmark/util"

export const LAYOUTS = ["inline", "stacked"] as const
export const CASES = ["lower", "upper", "title"] as const
export type Layout = (typeof LAYOUTS)[number]
export type Case = (typeof CASES)[number]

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

/** A name's logo: the mark an image model drew, and how the name is set
 *  beside it. There is no logo without a drawn mark. */
export type Design = {
  art: Art
  font: string
  palette: number
  layout?: Layout
  case?: Case
  /** The person's own brand colours, in place of the numbered palette. */
  colors?: { bg: string; ink: string; accent: string }
  /** Pixels the person painted on the icon. */
  touch?: Touch
  /** Changes to single shapes of the mark, by their number in it. */
  shapes?: ShapeEdit[]
}

/** A design read from the server, or null when it has no drawn mark we can
 *  show. Older designs carry fields from the retired menu; they are
 *  dropped, and an unknown typeface or palette falls back to the first. */
export function usable(
  design: (Partial<Design> & { art?: Art | null }) | null | undefined
): Design | null {
  const art = validArt(design?.art)
  if (!design || !art) return null
  const font = typeof design.font === "string" && design.font in FONTS
  const palette =
    Number.isInteger(design.palette) &&
    (design.palette as number) >= 0 &&
    (design.palette as number) < PALETTES.length
  return {
    art,
    font: font ? (design.font as string) : "outfit",
    palette: palette ? (design.palette as number) : 0,
    layout: design.layout === "stacked" ? "stacked" : "inline",
    case: CASES.includes(design.case as Case) ? design.case : undefined,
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
