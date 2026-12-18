import type { El } from "@/lib/wordmark/drawing"
import type { Choice } from "@/lib/wordmark/choose"
import type { Word } from "@/lib/wordmark/set-word"
import { mount, shift } from "@/lib/wordmark/place"

/** The word and its mark laid out: the mark beside the name, or above it.
 *  Returns the shapes and their box. */
export function arrange(
  { f, mark, layout }: Choice,
  { word, wordWidth, wordHeight, top, bottom, base }: Word
): { letters: El[]; box: [number, number, number, number] } {
  if (layout === "stacked") {
    const s = Math.max(base * 3.4, wordHeight * 2)
    const room = base * 0.8
    const width = Math.max(wordWidth, s)
    const my = top - room - s
    return {
      letters: [
        ...mount(mark, (width - s) / 2, my, s),
        ...word.map((el) => shift(el, (width - wordWidth) / 2)),
      ],
      box: [0, my, width, bottom],
    }
  }
  const size = Math.max(base * 2.2, wordHeight * 1.05) * 1.45
  const room = f.xHeight * 0.6
  const my = (top + bottom) / 2 - size / 2
  return {
    letters: [
      ...mount(mark, 0, my, size),
      ...word.map((el) => shift(el, size + room)),
    ],
    box: [
      0,
      Math.min(top, my),
      wordWidth + room + size,
      Math.max(bottom, my + size),
    ],
  }
}
