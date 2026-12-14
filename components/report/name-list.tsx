"use client"

import Link from "next/link"
import Wordmark, { useVariant } from "@/components/report/wordmark"
import type { Design } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

export type ListedName = {
  id: number
  name: string
  score: number | null
  mark?: Design | null
  href: string
}

// A long list opens with the current name in view, without moving the page.
function reveal(row: HTMLLIElement | null) {
  const list = row?.parentElement
  if (!row || !list) return
  const below = row.offsetTop + row.offsetHeight - list.clientHeight
  if (below > list.scrollTop) list.scrollTop = below + row.offsetHeight * 2
}

function Mark({ name, design }: { name: string; design?: Design | null }) {
  const [variant] = useVariant(name)
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <Wordmark
        name={name}
        variant={variant}
        design={design}
        className="w-24 shrink-0 rounded-md border"
      />
      <span className="truncate font-heading text-lg font-semibold">
        {name}
      </span>
    </span>
  )
}

/** Every name on this search, best first, so comparing is one click. */
export default function NameList({
  names,
  current,
}: {
  names: ListedName[]
  current: number
}) {
  return (
    <ul className="relative max-h-80 min-h-0 divide-y overflow-y-auto border-t lg:max-h-none">
      {names.map((item) => (
        <li key={item.id} ref={item.id === current ? reveal : undefined}>
          <Link
            href={item.href}
            aria-current={item.id === current ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-between gap-3 px-4 py-2 transition-colors hover:bg-muted",
              item.id === current &&
                "bg-primary text-primary-foreground hover:bg-primary"
            )}
          >
            <Mark name={item.name} design={item.mark} />
            {item.score === null ? (
              <span className="shrink-0 text-xs opacity-70">Not checked</span>
            ) : (
              <span className="shrink-0 text-sm tabular-nums opacity-70">
                {item.score}
                <span className="sr-only"> out of 100</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
