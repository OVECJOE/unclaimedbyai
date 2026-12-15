import type { El } from "@/lib/wordmark/drawing"
import type { Design } from "@/lib/wordmark/design"

/** One shape of a symbol, recoloured, hidden or moved. The numbers are in the
 *  100-unit box every symbol is drawn in. */
export type ShapeEdit = {
  i: number
  hide?: boolean
  color?: string
  dx?: number
  dy?: number
}

export function validShapes(list: ShapeEdit[] | null | undefined) {
  if (!Array.isArray(list) || list.length > 64) return undefined
  const ok = list.filter(
    (e) =>
      e &&
      Number.isInteger(e.i) &&
      e.i >= 0 &&
      e.i < 64 &&
      (e.color === undefined || HEX.test(e.color)) &&
      [e.dx, e.dy].every(
        (v) => v === undefined || (Number.isFinite(v) && Math.abs(v) <= 50)
      )
  )
  return ok.length ? ok : undefined
}

/** A symbol's shapes with the person's changes applied. */
export function restyle(els: El[], shapes: ShapeEdit[] | undefined): El[] {
  if (!shapes?.length) return els
  const by = new Map(shapes.map((e) => [e.i, e]))
  return els.flatMap((el, i) => {
    const edit = by.get(i)
    if (!edit) return [el]
    if (edit.hide) return []
    let out: El = { ...el }
    if (edit.color && out.tag !== "rect") out = { ...out, color: edit.color }
    if (edit.dx || edit.dy) {
      const move = `translate(${edit.dx ?? 0} ${edit.dy ?? 0})`
      if (out.tag === "rect")
        out = { ...out, x: out.x + (edit.dx ?? 0), y: out.y + (edit.dy ?? 0) }
      else
        out = {
          ...out,
          transform: `${move}${out.transform ? ` ${out.transform}` : ""}`,
        }
    }
    return [out]
  })
}

/** The icon is a grid of this many pixels each way for touch-ups. */
export const TOUCH_GRID = 48
/** A painted pixel: column, row and what colour. A colour is one of the
 *  palette's tones, "tile" for the tile showing through, or a #rrggbb. */
export type Touch = { cells: [number, number, string][] }
export const TOUCH_TONES = ["ink", "accent", "bg", "glyph", "tile"]
export const HEX = /^#[0-9a-fA-F]{6}$/

export function validTouch(touch: Touch | null | undefined): Touch | undefined {
  if (!touch || !Array.isArray(touch.cells) || touch.cells.length > 4000)
    return undefined
  const cells = touch.cells.filter(
    (c) =>
      Array.isArray(c) &&
      Number.isInteger(c[0]) &&
      Number.isInteger(c[1]) &&
      c[0] >= 0 &&
      c[0] < TOUCH_GRID &&
      c[1] >= 0 &&
      c[1] < TOUCH_GRID &&
      typeof c[2] === "string" &&
      (TOUCH_TONES.includes(c[2]) || HEX.test(c[2]))
  )
  return cells.length ? { cells } : undefined
}

export function validColors(c: Design["colors"] | null | undefined) {
  return c && HEX.test(c.bg) && HEX.test(c.ink) && HEX.test(c.accent)
    ? { bg: c.bg, ink: c.ink, accent: c.accent }
    : undefined
}
