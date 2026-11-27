"use client"

import { useEffect, useRef, useState } from "react"

const TICK_MS = 45
// Room kept under the newest words for the composer.
const FOOT_PX = 260

export const words = (text: string) => text.split(" ").length

// Whether the page should keep up with the writing. Only the reader's own
// scrolling changes it: the page growing under them never does.
let pinned = true

export function followWriting() {
  pinned = true
}

if (typeof window !== "undefined") {
  let last = 0
  const read = () =>
    window.setTimeout(() => {
      const page = document.documentElement
      const nearEnd =
        page.scrollHeight - window.scrollY - window.innerHeight < FOOT_PX
      // Scrolling back up lets go; returning to the end takes hold again.
      if (nearEnd) pinned = true
      else if (window.scrollY < last) pinned = false
      last = window.scrollY
    }, 150)
  for (const event of ["wheel", "touchmove", "keydown", "pointerup"]) {
    window.addEventListener(event, read, { passive: true })
  }
}

/** Counts up one word (or list item) at a time, like a reply being
 *  written. `total` may grow while the work goes on; only what is new is
 *  written. What was already there when the page opened (`instant`) and
 *  anything for people who ask for less motion appears at once. */
export function useWriter(
  total: number,
  { instant, onDone }: { instant: boolean; onDone?: () => void }
) {
  const [count, setCount] = useState(instant ? total : 0)
  const ref = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  // Whether anything has been written live, as opposed to shown at once.
  const wrote = useRef(false)

  useEffect(() => {
    if (count === total) {
      done.current?.()
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const id = window.setTimeout(() => {
      wrote.current = true
      setCount(reduce ? total : Math.min(count + 1, total))
    }, TICK_MS)
    return () => window.clearTimeout(id)
  }, [count, total])

  // After the new words are on the page, keep them in view.
  useEffect(() => {
    if (!wrote.current || !pinned || !ref.current) return
    const over =
      ref.current.getBoundingClientRect().bottom -
      (window.innerHeight - FOOT_PX)
    if (over > 0) window.scrollBy({ top: over })
  }, [count])

  return { written: Math.min(count, total), ref }
}

export function Caret() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-[1em] w-1.5 animate-pulse bg-primary align-text-bottom"
    />
  )
}

/** The part of `text` that `budget` words reach, with a caret while it
 *  is the thing being written. */
export function Typed({ text, budget }: { text: string; budget: number }) {
  const total = words(text)
  if (budget >= total) return <>{text}</>
  if (budget <= 0) return null
  return (
    <>
      {text.split(" ").slice(0, budget).join(" ")}
      <Caret />
    </>
  )
}
