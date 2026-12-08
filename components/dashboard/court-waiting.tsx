// Cases at Idea Court that are waiting on the person: a question to answer,
// evidence to bring, a trial to start or a jury to send out. Shows nothing
// when no case is waiting, so the home page stays about checking names.
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import type { CaseBrief } from "@/lib/court"

export default function CourtWaiting({ cases }: { cases: CaseBrief[] }) {
  if (cases.length === 0) return null
  return (
    <section aria-label="Idea Court" className="border border-primary bg-card">
      <div className="flex items-baseline justify-between gap-3 border-b px-5 py-3">
        <h2 className="font-heading text-xl font-semibold">
          {cases.length === 1
            ? "A case in Idea Court is waiting on you"
            : `${cases.length} cases in Idea Court are waiting on you`}
        </h2>
        <Link
          href="/dashboard/court"
          className="text-sm text-primary underline"
        >
          See all cases
        </Link>
      </div>
      <ul className="divide-y">
        {cases.slice(0, 3).map((one) => (
          <li key={one.id}>
            <Link
              href={`/dashboard/court/${one.id}`}
              className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-secondary/40"
            >
              <span className="line-clamp-1 font-heading text-lg">
                {one.brief}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-primary">
                Continue
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
