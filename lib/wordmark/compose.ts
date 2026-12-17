import {
  colour,
  contrast,
  luminance,
  onTile,
  reverse,
  type Palette,
} from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import { HEX, TOUCH_GRID } from "@/lib/wordmark/edits"
import type { Logo } from "@/lib/wordmark/build"
import { frameShape } from "@/lib/wordmark/place"
import { n } from "@/lib/wordmark/util"
import type { Tone } from "@/lib/wordmark/colour"

export type Composed = {
  viewBox: [number, number, number, number]
  els: El[]
  palette: Palette
}

export type Kind = "wide" | "reversed" | "compact" | "icon" | "favicon"

/** One drawing of the logo: the wide lockup, its reverse, or the app icon. */
export function compose(full: Logo, kind: Kind, aspect = 3): Composed {
  const mark =
    kind === "compact" && full.compact
      ? full.compact
      : aspect > 2 && full.flat
        ? { ...full.flat, flat: undefined }
        : full
  // A drawn mark's icon is the dark-mode logo: its background, its colours.
  const drawnIcon =
    mark.concept === "drawn" && (kind === "icon" || kind === "favicon")
  const base =
    kind === "reversed"
      ? reverse(mark.palette)
      : drawnIcon && luminance(mark.palette.bg) >= 0.25
        ? reverse(mark.palette)
        : mark.palette
  const palette = { ...base, glyph: onTile(base) }
  if (kind === "icon" || kind === "favicon") {
    const [gx0, gy0, gx1, gy1] = mark.glyph.box
    // The icon is the symbol as the logo draws it: its own colours, large, on
    // the logo's ground. Only a symbol too faint on that ground, one drawn
    // all in a pale accent, goes on a tile in the accent instead.
    const own = drawnIcon || !faint(mark.glyph.els, base)
    // A favicon is drawn bigger in its tile with heavier lines, so it holds
    // up at sixteen pixels.
    const small = kind === "favicon"
    const share = own
      ? small
        ? 0.86
        : 0.66
      : (mark.tile === "diamond" ? 0.44 : mark.tile === "hex" ? 0.54 : 0.5) *
        (small ? 1.28 : 1)
    const side = Math.max(gx1 - gx0, gy1 - gy0) / share
    const cx = (gx0 + gx1) / 2
    const cy = (gy0 + gy1) / 2
    // The symbol sits on a tile in the accent, in the clearest colour.
    const recolour = (el: El): El =>
      el.tag === "rect" || own
        ? el
        : {
            ...el,
            // A cut-out in a drawn mark shows the tile through it.
            ...(el.fill && el.fill !== "none"
              ? { fill: el.fill === "bg" ? "accent" : "glyph" }
              : {}),
            ...(el.stroke ? { stroke: "glyph" } : {}),
          }
    const cell = side / TOUCH_GRID
    const painted: El[] = (full.touch?.cells ?? []).map(([col, row, c]) => ({
      tag: "rect",
      x: cx - side / 2 + col * cell,
      y: cy - side / 2 + row * cell,
      // A hair over, so neighbouring pixels leave no seam.
      width: cell * 1.02,
      height: cell * 1.02,
      rx: 0,
      fill:
        c === "tile"
          ? own
            ? "bg"
            : "accent"
          : HEX.test(c)
            ? "ink"
            : (c as Tone),
      color: HEX.test(c) ? c : undefined,
    }))
    return {
      viewBox: [cx - side / 2, cy - side / 2, side, side],
      els: [
        frameShape(
          mark.tile,
          cx - side / 2,
          cy - side / 2,
          side,
          own ? "bg" : "accent"
        ),
        ...mark.glyph.els.map((el) => {
          const out = recolour(el)
          if (!small || out.tag === "rect" || !out.sw) return out
          const idea = mark.glyph.box[2] - mark.glyph.box[0] === 100
          return idea
            ? {
                ...out,
                sw: Math.max(out.sw * 1.2, (FAVICON_PIXELS * side) / 16),
              }
            : out
        }),
        ...painted,
      ],
      palette,
    }
  }
  const [x0, y0, x1, y1] = mark.box
  const w = x1 - x0
  const h = y1 - y0
  const fill = 0.74
  const width = Math.max(w / fill, (h / fill) * aspect)
  const height = width / aspect
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  return {
    viewBox: [cx - width / 2, cy - height / 2, width, height],
    els: [
      {
        tag: "rect",
        x: cx - width / 2,
        y: cy - height / 2,
        width,
        height,
        rx: 0,
        fill: "bg",
      },
      ...mark.letters,
    ],
    palette,
  }
}

/** Whether a symbol drawn only in the accent would barely show on the
 *  logo's ground. */
function faint(els: El[], p: Palette): boolean {
  const tones = els.flatMap((el) =>
    el.tag === "rect"
      ? []
      : [el.fill, el.stroke].filter((t) => t && t !== "none" && t !== "bg")
  )
  return (
    !tones.some((t) => t === "ink" || t === "glyph") &&
    contrast(p.accent, p.bg) < 3
  )
}

/** The thinnest line, in pixels, a 16-pixel favicon may keep. */
export const FAVICON_PIXELS = 1.5

/** The drawing as an SVG file's text, for download. */
export function toSvg(drawing: Composed): string {
  const [a, b, c, d] = drawing.viewBox
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(a)} ${n(b)} ${n(c)} ${n(d)}">${svgBody(drawing)}</svg>`
}

/** A drawing's shapes as SVG markup, with no <svg> round them, to place
 *  inside a larger picture. */
export function svgBody(drawing: Composed): string {
  const { els, palette } = drawing
  return els
    .map((el) => {
      if (el.tag === "rect") {
        return `<rect x="${n(el.x)}" y="${n(el.y)}" width="${n(el.width)}" height="${n(el.height)}" rx="${n(el.rx)}" fill="${el.color ?? colour(el.fill, palette)}"/>`
      }
      const fill =
        el.fill === "none"
          ? "none"
          : el.fill
            ? (el.color ?? colour(el.fill, palette))
            : "none"
      const stroke = el.stroke
        ? ` stroke="${el.color ?? colour(el.stroke, palette)}" stroke-width="${n(el.sw ?? 0)}"${el.tag === "path" ? ` stroke-linecap="${el.cap ?? "butt"}"${el.join ? ` stroke-linejoin="${el.join}"` : ""}` : ""}`
        : ""
      if (el.tag === "circle") {
        return `<circle cx="${n(el.cx)}" cy="${n(el.cy)}" r="${n(el.r)}" fill="${fill}"${stroke}${el.transform ? ` transform="${el.transform}"` : ""}/>`
      }
      const transform = el.transform
      return `<path d="${el.d}" fill="${fill}"${stroke}${transform ? ` transform="${transform}"` : ""}/>`
    })
    .join("")
}
