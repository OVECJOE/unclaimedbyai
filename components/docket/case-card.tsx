import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons"
import type { DocketEntry } from "@/lib/court"
import { cn } from "@/lib/utils"

export function shownOn(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

/** One published case: the idea, what the court found, and the way in. */
export default function CaseCard({
  entry,
  featured = false,
  className,
}: {
  entry: DocketEntry
  featured?: boolean
  className?: string
}) {
  return (
    <Link
      href={`/court/docket/${entry.slug}`}
      className={cn(
        "group flex h-full flex-col gap-5 border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg hover:shadow-primary/15 sm:p-7",
        featured && "sm:p-10",
        className
      )}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
          Case dismissed
        </span>
        <span className="text-xs text-muted-foreground">
          {shownOn(entry.published_at)}
        </span>
      </span>
      <span
        className={cn(
          "font-heading leading-[1.15] text-balance",
          featured
            ? "text-3xl sm:text-5xl"
            : "line-clamp-5 text-2xl sm:text-[1.75rem]"
        )}
      >
        {entry.brief}
      </span>
      {entry.note ? (
        <span
          className={cn(
            "text-muted-foreground",
            featured ? "max-w-3xl text-lg" : "line-clamp-3"
          )}
        >
          {entry.note}
        </span>
      ) : null}
      <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-primary">
        Read the full record
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="size-4 transition-transform group-hover:translate-x-1"
        />
      </span>
    </Link>
  )
}
