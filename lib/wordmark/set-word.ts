import type { El, Placed } from "@/lib/wordmark/drawing"
import type { Choice } from "@/lib/wordmark/choose"
import { mount } from "@/lib/wordmark/place"
import { TRACKING } from "@/lib/wordmark/fonts"

/** The name set in its typeface, one letter at a time, with the one crafted
 *  detail: the dot of the i or a letter rebuilt as the symbol, or one letter
 *  tinted. Letters are never allowed to touch. */
export function setWord({
  text,
  seed,
  font,
  f,
  letterCase,
  layout,
  craft,
  idea,
  at,
  symbol,
}: Choice) {
  const shown = [...text].map((c, i) =>
    letterCase === "upper" || (letterCase === "title" && i === 0)
      ? c.toUpperCase()
      : c
  )
  const upper = letterCase === "upper"
  const gap = (TRACKING[font] ?? -0.02) * f.upem + (upper ? 0.07 * f.upem : 0)
  const base = upper ? f.capHeight : f.xHeight
  const onAccent = layout === "badge"
  const wordCraft = layout === "plain" ? craft : "none"
  const dotAt = wordCraft === "dot" ? text.indexOf("i") : -1
  const tintAt = wordCraft === "tint" ? (seed >>> 6) % text.length : -1

  // Set the word.
  const word: El[] = []
  let x = 0
  let top = -base
  let bottom = 0
  let glyph: Placed = { els: idea.els, box: [0, 0, 100, 100] }
  let symbolId: string | null = null
  // Letters are never allowed to touch: if tightening would close the gap
  // between two shapes below this, they are pushed apart.
  const MIN_GAP = 22
  let prevRight = -Infinity
  let tightest = Infinity
  for (let i = 0; i < shown.length; i += 1) {
    const c = shown[i]
    const g = f.glyphs[c]
    const b = f.bounds[c]
    if (i > 0) {
      const need = prevRight + MIN_GAP - (x + b[0])
      if (need > 0) x += need
      tightest = Math.min(tightest, x + b[0] - prevRight)
    }
    prevRight = x + b[2] + (layout === "letter" && i === at ? 0 : 0)
    top = Math.min(top, -b[3])
    bottom = Math.max(bottom, -b[1])
    if (layout === "letter" && i === at && symbol) {
      const placed = symbol.draw(f, c, x)
      word.push(...placed.els)
      glyph = placed
      symbolId = symbol.id
      top = Math.min(top, placed.box[1])
      bottom = Math.max(bottom, placed.box[3])
      x += g.w + symbol.extra * f.stem + gap
    } else if (i === dotAt && f.glyphs.i0 && f.bounds.i0) {
      // The dot of the i becomes the symbol.
      const z = f.bounds.i0
      // The space the dot had, measured from the letter itself.
      const room = b[3] - z[3]
      const dotSize = Math.min(room * 1.55, f.xHeight * 0.7)
      word.push({
        tag: "path",
        d: f.glyphs.i0.d,
        fill: "ink",
        transform: `translate(${x} 0)`,
      })
      // Its base sits where the old dot's base did, and it grows upward.
      const dotY = -b[3] + room * 0.92 - dotSize
      word.push(
        ...mount(idea.els, x + (z[0] + z[2]) / 2 - dotSize / 2, dotY, dotSize)
      )
      top = Math.min(top, dotY)
      x += g.w + gap
    } else {
      word.push({
        tag: "path",
        d: g.d,
        fill: onAccent ? "glyph" : i === tintAt ? "accent" : "ink",
        transform: `translate(${x} 0)`,
      })
      x += g.w + gap
    }
  }
  const wordWidth = x - gap
  const wordHeight = bottom - top
  return {
    word,
    glyph,
    symbolId,
    wordWidth,
    wordHeight,
    top,
    bottom,
    tightest,
    base,
  }
}

export type Word = ReturnType<typeof setWord>
