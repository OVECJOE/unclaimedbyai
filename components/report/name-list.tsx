import Link from "next/link"
import { cn } from "@/lib/utils"

export type ListedName = {
  id: number
  name: string
  score: number | null
  href: string
}

/** The other names on this search, best first, so comparing is one click. */
export default function NameList({
  names,
  current,
}: {
  names: ListedName[]
  current: number
}) {
  return (
    <ul className="max-h-80 divide-y overflow-y-auto border-t">
      {names.map((item) => (
        <li key={item.id}>
          <Link
            href={item.href}
            aria-current={item.id === current ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-between gap-3 border-l-2 border-transparent px-4 py-2 transition-colors hover:bg-muted",
              item.id === current && "border-primary bg-primary/5"
            )}
          >
            <span className="truncate font-heading text-lg font-semibold">
              {item.name}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {item.score === null ? "Not checked" : `${item.score}/100`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
