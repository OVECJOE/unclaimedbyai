import Link from "next/link"
import { TierBadge } from "@/components/tier-badge"
import type { CheckedNameItem } from "@/lib/api"
import { formatDateTime, formatShortDate } from "@/lib/utils"

/**
 * The names you checked most recently, newest first, each linking to
 * its report. Single-name checks never appear in search history, so
 * without this they had nowhere to be found from the home page.
 *
 * One line per name, with score and tier in fixed-width columns so
 * they line up down the list and can be compared at a glance.
 */
export default function RecentChecks({ items }: { items: CheckedNameItem[] }) {
  if (!items.length) {
    return (
      <p className="p-5 text-sm text-muted-foreground">
        Names you check show up here. Switch the box to{" "}
        <span className="font-semibold text-foreground">Name</span> and try one.
      </p>
    )
  }

  return (
    <ul className="divide-y">
      {items.map((item) => (
        <li key={item.name_id}>
          <Link
            href={`/dashboard/history/${item.search_id}/results/${encodeURIComponent(item.name)}`}
            className="grid grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] items-center gap-3 px-5 py-2.5 transition-colors hover:bg-muted/40"
          >
            <span className="min-w-0">
              <span className="block truncate font-heading text-lg leading-tight font-semibold">
                {item.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {item.checked_at ? (
                  <time
                    dateTime={item.checked_at}
                    title={formatDateTime(item.checked_at)}
                  >
                    {formatShortDate(item.checked_at)}
                  </time>
                ) : (
                  "Not checked yet"
                )}
                {item.watch_id ? " · On your watchlist" : ""}
              </span>
            </span>
            <span className="text-right text-xs text-muted-foreground tabular-nums">
              {item.score !== null ? `${item.score}/100` : null}
            </span>
            <span className="flex justify-end *:w-full">
              {item.tier ? <TierBadge tier={item.tier} /> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
