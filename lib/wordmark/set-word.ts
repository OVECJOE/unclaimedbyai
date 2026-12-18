import type { El } from "@/lib/wordmark/drawing"
import type { Choice } from "@/lib/wordmark/choose"
import { TRACKING } from "@/lib/wordmark/fonts"

/** The name set in its typeface, one letter at a time. Letters are never
 *  allowed to touch. */
export function setWord({ text, font, f, letterCase }: Choice) {
  const shown = [...text].map((c, i) =>
    letterCase === "upper" || (letterCase === "title" && i === 0)
      ? c.toUpperCase()
      : c
  )
  const upper = letterCase === "upper"
  const gap = (TRACKING[font] ?? -0.02) * f.upem + (upper ? 0.07 * f.upem : 0)
  const base = upper ? f.capHeight : f.xHeight

  const word: El[] = []
  let x = 0
  let top = -base
  let bottom = 0
  // If tightening would close the gap between two shapes below this, they
  // are pushed apart.
  const MIN_GAP = 22
  let prevRight = -Infinity
  for (let i = 0; i < shown.length; i += 1) {
    const c = shown[i]
    const g = f.glyphs[c]
    const b = f.bounds[c]
    if (!g || !b) continue
    if (i > 0) {
      const need = prevRight + MIN_GAP - (x + b[0])
      if (need > 0) x += need
    }
    prevRight = x + b[2]
    top = Math.min(top, -b[3])
    bottom = Math.max(bottom, -b[1])
    word.push({
      tag: "path",
      d: g.d,
      fill: "ink",
      transform: `translate(${x} 0)`,
    })
    x += g.w + gap
  }
  return {
    word,
    wordWidth: x - gap,
    wordHeight: bottom - top,
    top,
    bottom,
    base,
  }
}

export type Word = ReturnType<typeof setWord>
