"use client"

import { useMemo, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { DocketEntry } from "@/lib/court"
import CaseCard from "./case-card"

/**
 * Every published case. The newest leads the page in large type; the rest
 * sit in a grid, and a search narrows them by what the idea says.
 */
export default function DocketBrowser({ entries }: { entries: DocketEntry[] }) {
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const shown = useMemo(
    () =>
      needle
        ? entries.filter((one) =>
            `${one.brief} ${one.note ?? ""}`.toLowerCase().includes(needle)
          )
        : entries,
    [entries, needle]
  )
  const lead = needle ? undefined : shown[0]
  const rest = needle ? shown : shown.slice(1)

  return (
    <div className="space-y-6">
      {entries.length > 3 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <HugeiconsIcon
              icon={Search01Icon}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the cases"
              aria-label="Search the cases"
              className="h-11 bg-background pl-9"
            />
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {needle
              ? `${shown.length} of ${entries.length} cases`
              : `${entries.length} cases`}
          </p>
        </div>
      ) : null}

      {shown.length === 0 ? (
        <div className="space-y-4 border bg-card p-8 text-center">
          <p className="font-heading text-2xl">No case mentions that.</p>
          <Button variant="outline" onClick={() => setQuery("")}>
            Show every case
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lead ? (
            <CaseCard
              entry={lead}
              featured
              className="sm:col-span-2 lg:col-span-3"
            />
          ) : null}
          {rest.map((entry) => (
            <CaseCard key={entry.slug} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}
