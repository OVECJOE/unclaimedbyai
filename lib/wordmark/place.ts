import type { Tone } from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import { n } from "@/lib/wordmark/util"

/** The app icon's tile: a rounded square at x, y, s wide. */
export function tileShape(x: number, y: number, s: number, tone: Tone): El {
  const p = (u: number, v: number) => `${n(x + u * s)} ${n(y + v * s)}`
  const d = `M${p(0.26, 0)}L${p(0.74, 0)}Q${p(1, 0)} ${p(1, 0.26)}L${p(1, 0.74)}Q${p(1, 1)} ${p(0.74, 1)}L${p(0.26, 1)}Q${p(0, 1)} ${p(0, 0.74)}L${p(0, 0.26)}Q${p(0, 0)} ${p(0.26, 0)}Z`
  return { tag: "path", d, fill: tone }
}

/** Places a 100-unit drawing at x, y and size, keeping any turn it has. */
export function mount(els: El[], x: number, y: number, size: number): El[] {
  const k = size / 100
  return els.flatMap((el): El[] => {
    if (el.tag === "rect") return []
    const placed = `translate(${n(x)} ${n(y)}) scale(${n(k * 1000) / 1000})${el.transform ? ` ${el.transform}` : ""}`
    return [{ ...el, transform: placed }]
  })
}

/** Moves an element sideways. */
export function shift(el: El, dx: number): El {
  if (el.tag === "rect") return { ...el, x: el.x + dx }
  if (el.tag === "circle") return { ...el, cx: el.cx + dx }
  return {
    ...el,
    transform: `translate(${dx} 0)${el.transform ? ` ${el.transform}` : ""}`,
  }
}
