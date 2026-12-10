"use client"

// The line in the balloon: the court's markdown, formatted from the first
// letter. The whole line is laid out at once, so the balloon never grows or
// reflows, and what has not been said yet is painted clear.
import { useEffect, useLayoutEffect, useRef } from "react"
import { plain } from "../bench"
import Spoken, { INLINE } from "../spoken"

const UNSAID = "court-unsaid"

/** The words alone, as they are heard. */
export function words(markdown: string): string {
  return plain(
    markdown
      .split(INLINE)
      .map((piece, i) =>
        i % 2 === 0
          ? piece
          : piece.startsWith("[")
            ? piece.slice(1, piece.indexOf("]("))
            : piece.replace(/^[*_`]+|[*_`]+$/g, "")
      )
      .join("")
  )
}

/** Cut a long line at a word, never through a piece of formatting. */
export function clip(markdown: string, most: number): string {
  if (words(markdown).length <= most) return markdown
  let out = ""
  let left = most
  for (const [i, piece] of markdown.split(INLINE).entries()) {
    const size = i % 2 === 0 ? piece.length : words(piece).length
    if (size > left) {
      if (i % 2 === 0)
        out += piece.slice(0, Math.max(0, piece.lastIndexOf(" ", left)))
      break
    }
    out += piece
    left -= size
  }
  return `${out
    .trimEnd()
    .replace(/\n\s*(?:[-*]|\d+\.)$/, "")
    .replace(/[,;:.]$/, "")}…`
}

export default function Said({
  text,
  progress,
}: {
  text: string
  /** How much of the line has been spoken, 0 to 1. */
  progress: number
}) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    // A browser that cannot paint a range clear shows the line whole.
    if (!el || !("highlights" in CSS)) return
    let left = Math.round(progress * el.textContent!.length)
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node && left >= node.textContent!.length) {
      left -= node.textContent!.length
      node = walker.nextNode()
    }
    // A bullet waits for its own words.
    for (const item of el.querySelectorAll("li"))
      item.style.visibility =
        node &&
        !item.contains(node) &&
        node.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING
          ? "hidden"
          : ""
    if (!node) {
      CSS.highlights.delete(UNSAID)
      return
    }
    const range = document.createRange()
    range.setStart(node, left)
    range.setEnd(el, el.childNodes.length)
    CSS.highlights.set(UNSAID, new Highlight(range))
  })
  useEffect(() => () => void globalThis.CSS?.highlights?.delete(UNSAID), [])
  return (
    <>
      <style>{`::highlight(${UNSAID}) { color: transparent }`}</style>
      <div ref={box}>
        <Spoken
          text={text}
          className="space-y-1.5 [&_a]:font-semibold [&_a]:no-underline"
        />
      </div>
    </>
  )
}
