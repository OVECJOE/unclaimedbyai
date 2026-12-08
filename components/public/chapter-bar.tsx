"use client"

// A slim bar pinned under the header that lists the page's chapters and
// lights the one on screen. Tapping a chapter jumps to it.
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export type Chapter = { id: string; label: string }

export default function ChapterBar({ chapters }: { chapters: Chapter[] }) {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    const seen = new Map<string, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          seen.set(entry.target.id, entry.isIntersecting)
        // The first chapter in page order that is on screen is the current one.
        setCurrent(chapters.find((one) => seen.get(one.id))?.id ?? null)
      },
      // A chapter counts once it reaches the upper half of the screen.
      { rootMargin: "-20% 0px -55% 0px" }
    )
    for (const one of chapters) {
      const el = document.getElementById(one.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [chapters])

  return (
    <nav
      aria-label="Chapters on this page"
      className="sticky top-16 z-40 border-b bg-background/90 backdrop-blur-sm"
    >
      <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2">
        {chapters.map((one) => (
          <li key={one.id} className="shrink-0">
            <a
              href={`#${one.id}`}
              aria-current={current === one.id ? "location" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center border border-transparent px-3 font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase transition-colors",
                current === one.id
                  ? "border-primary bg-primary/5 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {one.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
