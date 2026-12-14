import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import Wordmark from "@/components/report/wordmark"
import { SectionHeader } from "@/components/public/section-header"
import type { FeaturedSheet } from "@/lib/landing-sheets"

/** Real brand sheets, each opening as its own page. Only shown when at least
 *  three are featured: a half-empty gallery would look unfinished. */
export default function Gallery({ sheets }: { sheets: FeaturedSheet[] }) {
  if (sheets.length < 3) return null
  const shown = sheets.slice(0, sheets.length >= 6 ? 6 : 3)
  return (
    <section className="border-b px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl space-y-10">
        <SectionHeader eyebrow="Brand sheets" title="Names made here" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {shown.map((one) => (
            <li key={one.slug}>
              <Link
                href={`/brand/${one.slug}`}
                className="group block h-full border bg-card p-2 transition-colors hover:border-primary sm:p-3"
              >
                <Wordmark
                  name={one.name}
                  variant={one.variant}
                  design={one.mark}
                  aspect={4 / 3}
                  className="rounded-lg"
                />
                <span className="mt-3 flex items-center justify-between gap-2 px-0.5">
                  <span className="truncate font-heading text-2xl leading-none">
                    {one.name}
                  </span>
                  {one.domains.find((d) => d.tld === "com")?.free ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        className="size-4"
                      />
                      .com free
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
