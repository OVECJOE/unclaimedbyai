"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import Wordmark, { useVariant } from "@/components/report/wordmark"
import type { ListedName } from "@/components/report/name-list"
import { cn } from "@/lib/utils"

function Tile({ item, current }: { item: ListedName; current: boolean }) {
  const [variant] = useVariant(item.name)
  const ref = useRef<HTMLAnchorElement>(null)
  // The name being read starts in view, without moving the page up or down.
  useEffect(() => {
    if (current) {
      ref.current?.scrollIntoView({ inline: "center", block: "nearest" })
    }
  }, [current])
  return (
    <Link
      ref={ref}
      href={item.href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "group relative block w-36 shrink-0 snap-start border bg-card p-1.5 transition-colors hover:border-primary sm:w-40",
        current && "border-primary ring-2 ring-primary"
      )}
    >
      <Wordmark
        name={item.name}
        variant={variant}
        design={item.mark}
        aspect={5 / 3}
        className="rounded-md"
      />
      <span className="mt-1.5 flex items-baseline justify-between gap-2 px-0.5">
        <span className="truncate font-heading text-base leading-tight font-semibold">
          {item.name}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {item.score === null ? (
            "New"
          ) : (
            <>
              {item.score}
              <span className="sr-only"> out of 100</span>
            </>
          )}
        </span>
      </span>
    </Link>
  )
}

/** Every name on this search as a row of logos across the top, best first,
 *  so comparing is one click and the report below keeps the full width. */
export default function NameStrip({
  names,
  current,
  compareHref,
}: {
  names: ListedName[]
  current: number
  compareHref: string
}) {
  return (
    <nav aria-label="Names in this search" className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {names.length} names
        </h2>
        <Link href={compareHref} className="text-xs text-primary underline">
          Compare all
        </Link>
      </div>
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {names.map((item) => (
          <li key={item.id} className="shrink-0">
            <Tile item={item} current={item.id === current} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
