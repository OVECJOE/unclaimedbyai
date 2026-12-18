import {
  colour,
  luminance,
  onTile,
  reverse,
  type Palette,
} from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import { HEX, TOUCH_GRID } from "@/lib/wordmark/edits"
import type { Logo } from "@/lib/wordmark/build"
import { tileShape } from "@/lib/wordmark/place"
import { n } from "@/lib/wordmark/util"
import type { Tone } from "@/lib/wordmark/colour"

export type Composed = {
  viewBox: [number, number, number, number]
  els: El[]
  palette: Palette
}

export type Kind = "wide" | "reversed" | "compact" | "icon" | "favicon"

/** One drawing of the logo: the wide lockup, its reverse, the compact
 *  version, or the app icon and favicon. */
export function compose(full: Logo, kind: Kind, aspect = 3): Composed {
  const mark =
    kind === "compact" && full.compact
      ? full.compact
      : aspect > 2 && full.flat
        ? { ...full.flat, flat: undefined }
        : full
  const icon = kind === "icon" || kind === "favicon"
  // The icon is the dark version of the logo: the mark in its own colours
  // on the logo's darker ground.
  const base =
    kind === "reversed" || (icon && luminance(mark.palette.bg) >= 0.25)
      ? reverse(mark.palette)
      : mark.palette
  const palette = { ...base, glyph: onTile(base) }
  if (icon) {
    // A favicon fills more of its tile, so it holds up at sixteen pixels.
    const side = 100 / (kind === "favicon" ? 0.86 : 0.66)
    const x = 50 - side / 2
    const cell = side / TOUCH_GRID
    const painted: El[] = (full.touch?.cells ?? []).map(([col, row, c]) => ({
      tag: "rect",
      x: x + col * cell,
      y: x + row * cell,
      // A hair over, so neighbouring pixels leave no seam.
      width: cell * 1.02,
      height: cell * 1.02,
      rx: 0,
      fill: c === "tile" ? "bg" : HEX.test(c) ? "ink" : (c as Tone),
      color: HEX.test(c) ? c : undefined,
    }))
    return {
      viewBox: [x, x, side, side],
      els: [tileShape(x, x, side, "bg"), ...full.mark, ...painted],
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
