"use client"

import { useEffect, useRef, useState } from "react"

/**
 * A ruler along the top edge that fills as you read the article body (not
 * the comments or footer under it): fine ticks for the whole length, a
 * violet line for what is read. A small label at the corner says how many
 * minutes are left, and appears only while you are in the writing. Drawn
 * with one transform, updated at most once a frame.
 */
export default function ReadingProgress({
  targetId,
  minutes,
}: {
  targetId: string
  /** Reading time in minutes; without it there is no countdown label. */
  minutes?: number
}) {
  const barRef = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const target = document.getElementById(targetId)
    const bar = barRef.current
    if (!target || !bar) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = target.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const read = -rect.top + window.innerHeight * 0.25
      const progress = total > 0 ? Math.min(1, Math.max(0, read / total)) : 1
      bar.style.transform = `scaleX(${progress})`
      // Only while the reader is inside the writing: not before it, not after.
      const inside = progress > 0.03 && progress < 0.97
      setLeft(
        inside && minutes
          ? Math.max(1, Math.ceil(minutes * (1 - progress)))
          : null
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [targetId, minutes])

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, color-mix(in oklab, var(--foreground) 22%, transparent) 0 1px, transparent 1px 8px)",
          backgroundSize: "100% 4px",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div ref={barRef} className="h-0.5 origin-left scale-x-0 bg-primary" />
      </div>
      <p
        aria-hidden="true"
        className={`pointer-events-none fixed right-4 bottom-4 z-[60] border bg-background/95 px-2.5 py-1 font-mono text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase transition-opacity max-lg:bottom-16 ${left === null ? "opacity-0" : "opacity-100"}`}
      >
        {left ?? 0} min left
      </p>
    </>
  )
}
