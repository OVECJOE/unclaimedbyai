/**
 * The parts brand artwork is made of, shared by the previews on the page and
 * the files the pack is drawn into, so both are made the same way.
 */
import { reverse } from "@/lib/wordmark/colour"
import { compose, type Composed, type Logo } from "@/lib/wordmark"

export type Ground = "light" | "dark"

/** x, y, width, height. */
export type Box = [number, number, number, number]

export function paletteOf(full: Logo, ground: Ground) {
  return ground === "dark" ? reverse(full.palette) : full.palette
}

/** The wide logo with no ground of its own. */
export function wordmark(full: Logo, ground: Ground): Composed {
  const drawing = compose(full, ground === "dark" ? "reversed" : "wide", 3)
  return { ...drawing, els: drawing.els.slice(1) }
}

/** The symbol alone, in its own colours, with no tile. */
export function symbol(full: Logo, ground: Ground): Composed {
  const icon = compose(full, "icon")
  return {
    ...icon,
    els: icon.els.slice(1),
    palette: { ...paletteOf(full, ground), glyph: icon.palette.glyph },
  }
}

/** Where a drawing lands in a box, keeping its proportions: as large as
 *  fits, centred across the other way. */
export function fit(
  drawing: Composed,
  box: Box,
  align: "start" | "middle" | "end" = "start"
): Box {
  const [x, y, w, h] = box
  const [, , vw, vh] = drawing.viewBox
  const scale = Math.min(w / vw, h / vh)
  const fw = vw * scale
  const fh = vh * scale
  const fx =
    align === "start" ? x : align === "end" ? x + w - fw : x + (w - fw) / 2
  return [fx, y + (h - fh) / 2, fw, fh]
}

/** The domain to show on the artwork: one the check found free. */
export function shownDomain(name: string, free: string | undefined) {
  return free ?? `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`
}

/** The launch post's type size: the domain whole on its own line across
 *  900 units, however long it is. Wide faces run near 0.62 em a letter. */
export function launchSize(domain: string) {
  return Math.min(140, Math.floor(900 / (domain.length * 0.62)))
}
