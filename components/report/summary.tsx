"use client"

import { Loading03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useLookups } from "@/components/report/live-lookups"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { reportTiles } from "@/lib/report-tiles"
import type { ReportView, Tone } from "@/lib/report-view"
import { cn } from "@/lib/utils"

const WORD: Record<Tone, string> = {
  good: "text-green-700 dark:text-green-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-destructive",
  none: "text-muted-foreground",
}

/** The four answers at a glance, as the tabs of the panel below. A tile
 *  whose slower sites are still out says so itself. Pass no nameId to
 *  show an earlier report as it stands. */
export default function ReportSummary({
  view,
  nameId,
}: {
  view: ReportView
  nameId: number | null
}) {
  const waiting = useLookups(nameId)
  return (
    <TabsList
      aria-label="Check results"
      className="grid w-full grid-cols-2 gap-px border border-b-0 bg-border p-0 group-data-horizontal/tabs:h-auto xl:grid-cols-4"
    >
      {reportTiles(view).map((tile) => {
        const { pending, failed } = waiting[tile.tab]
        return (
          <TabsTrigger
            key={tile.tab}
            value={tile.tab}
            className="h-full min-w-0 flex-col items-start justify-start gap-0 border-0 bg-muted p-2.5 text-left tracking-normal whitespace-normal normal-case shadow-[inset_0_-1px_0_var(--border)] hover:bg-[color-mix(in_oklch,var(--primary)_6%,var(--card))] sm:p-4 data-active:bg-card data-active:shadow-none dark:data-active:bg-card"
          >
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {tile.label}
            </span>
            <span
              className={cn(
                "mt-1 font-heading text-2xl leading-none font-semibold sm:mt-2 sm:text-3xl 2xl:text-4xl",
                WORD[tile.tone]
              )}
            >
              {tile.value}
            </span>
            <span
              aria-live="polite"
              className="mt-1 text-xs font-normal text-muted-foreground"
            >
              {pending ? (
                <span className="flex items-start gap-1.5">
                  <HugeiconsIcon
                    icon={Loading03Icon}
                    aria-hidden="true"
                    className="mt-0.5 size-3 shrink-0 animate-spin"
                  />
                  Checking {pending}
                </span>
              ) : failed ? (
                `Couldn’t check ${failed}. Reload to retry.`
              ) : (
                tile.caption
              )}
            </span>
          </TabsTrigger>
        )
      })}
    </TabsList>
  )
}
