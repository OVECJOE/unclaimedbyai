import type { El } from "@/lib/wordmark/drawing"
import type { Choice } from "@/lib/wordmark/choose"
import type { Word } from "@/lib/wordmark/set-word"
import { frameShape, mount, shift } from "@/lib/wordmark/place"

/** The word and its symbol laid out as the layout asks: beside, above, after,
 *  on a badge, or the name alone. Returns the shapes and their box. */
export function arrange(
  { seed, f, idea, frame, layout, drawn }: Choice,
  { word, wordWidth, wordHeight, top, bottom, base }: Word
): { letters: El[]; box: [number, number, number, number] } {
  const size = Math.max(base * 2.2, wordHeight * 1.05) * (drawn ? 1.45 : 1)
  const framed = (px: number, py: number, s: number): El[] =>
    frame === "none"
      ? mount(idea.els, px, py, s)
      : [
          frameShape(frame, px, py, s, "accent"),
          ...mount(
            idea.els,
            px + s * (frame === "diamond" ? 0.28 : 0.23),
            py + s * (frame === "diamond" ? 0.28 : 0.23),
            s * (frame === "diamond" ? 0.44 : 0.54),
            true
          ),
        ]
  const cy = (top + bottom) / 2
  let letters: El[] = []
  let box: [number, number, number, number] = [0, top, wordWidth, bottom]

  if (layout === "inline" || layout === "end") {
    const room = f.xHeight * 0.6
    const my = cy - size / 2
    if (layout === "inline") {
      letters = [
        ...framed(0, my, size),
        ...word.map((el) => shift(el, size + room)),
      ]
    } else {
      letters = [...word, ...framed(wordWidth + room, my, size)]
    }
    box = [
      0,
      Math.min(top, my),
      wordWidth + room + size,
      Math.max(bottom, my + size),
    ]
  } else if (layout === "stacked") {
    const s = Math.max(base * 3.4, wordHeight * 2)
    const room = base * 0.8
    const width = Math.max(wordWidth, s)
    const my = top - room - s
    letters = [
      ...framed((width - s) / 2, my, s),
      ...word.map((el) => shift(el, (width - wordWidth) / 2)),
    ]
    box = [0, my, width, bottom]
  } else if (layout === "badge") {
    const padY = base * 0.75
    const padX = base * 1.1
    const h = wordHeight + padY * 2
    const m = Math.min(wordHeight * 1.3, h * 0.82)
    const lead = m + base * 0.5
    const w = wordWidth + padX * 2 + lead
    const round = (seed >>> 5) % 2 ? h / 2 : h * 0.24
    const my = cy - m / 2
    letters = [
      {
        tag: "rect",
        x: 0,
        y: top - padY,
        width: w,
        height: h,
        rx: round,
        fill: "accent",
      },
      ...mount(idea.els, padX, my, m, true),
      ...word.map((el) => shift(el, padX + lead)),
    ]
    box = [0, top - padY, w, bottom + padY]
  } else {
    letters = [...word]
  }

  return { letters, box }
}
