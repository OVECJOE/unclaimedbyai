import type { Tone } from "@/lib/wordmark/colour"
import type { El } from "@/lib/wordmark/drawing"
import type { Frame } from "@/lib/wordmark/design"
import { n } from "@/lib/wordmark/util"

/** The outline of a frame, in a box starting at x, y and s wide. */
export function frameShape(
  frame: Frame,
  x: number,
  y: number,
  s: number,
  tone: Tone
): El {
  const p = (u: number, v: number) => `${n(x + u * s)} ${n(y + v * s)}`
  const d =
    frame === "diamond"
      ? `M${p(0.5, 0)}L${p(1, 0.5)}L${p(0.5, 1)}L${p(0, 0.5)}Z`
      : frame === "hex"
        ? `M${p(0.5, 0)}L${p(0.933, 0.25)}L${p(0.933, 0.75)}L${p(0.5, 1)}L${p(0.067, 0.75)}L${p(0.067, 0.25)}Z`
        : frame === "circle"
          ? `M${p(0.5, 0)}A${n(s / 2)} ${n(s / 2)} 0 1 1 ${p(0.5, 1)}A${n(s / 2)} ${n(s / 2)} 0 1 1 ${p(0.5, 0)}Z`
          : `M${p(0.26, 0)}L${p(0.74, 0)}Q${p(1, 0)} ${p(1, 0.26)}L${p(1, 0.74)}Q${p(1, 1)} ${p(0.74, 1)}L${p(0.26, 1)}Q${p(0, 1)} ${p(0, 0.74)}L${p(0, 0.26)}Q${p(0, 0)} ${p(0.26, 0)}Z`
  return { tag: "path", d, fill: tone }
}

/** Places a 100-unit drawing at x, y and size, keeping any turn it has. */
export function mount(
  els: El[],
  x: number,
  y: number,
  size: number,
  one = false
): El[] {
  const k = size / 100
  return els.flatMap((el): El[] => {
    if (el.tag === "rect") return []
    const placed = `translate(${n(x)} ${n(y)}) scale(${n(k * 1000) / 1000})${el.transform ? ` ${el.transform}` : ""}`
    return [
      {
        ...el,
        transform: placed,
        ...(one && el.fill && el.fill !== "none"
          ? { fill: "glyph" as Tone }
          : {}),
        ...(one && el.stroke ? { stroke: "glyph" as Tone } : {}),
      },
    ]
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
