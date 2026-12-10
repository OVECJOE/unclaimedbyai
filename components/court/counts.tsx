// The three counts, each showing where it stands and the charge as the answers
// have reshaped it.
import type { CourtCase, CourtEvent } from "@/lib/court"
import { cn } from "@/lib/utils"
import { COUNT_TITLES, VERDICT_WORDS } from "./labels"

export const TAG =
  "border px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-widest uppercase"

const VERDICT_TONE: Record<string, string> = {
  guilty: "border-destructive text-destructive",
  not_proven: "border-foreground/30 text-muted-foreground",
  dismissed: "border-primary text-primary",
}

/** The counts whose charge an answer has rewritten, read off the record. */
function amendedCounts(events: CourtEvent[]): Set<number> {
  const amended = new Set<number>()
  for (const event of events) {
    if (!event.text.startsWith("The charges are amended")) continue
    for (const match of event.text.matchAll(/\*\*Count (\d):\*\*/g))
      amended.add(Number(match[1]))
  }
  return amended
}

export default function CourtCounts({
  courtCase,
  className,
}: {
  courtCase: CourtCase
  className?: string
}) {
  const counts = courtCase.ruling?.counts ?? []
  const verdict = courtCase.ruling?.verdict
  const amended = amendedCounts(courtCase.events)
  const onCount = courtCase.state === "trial" ? courtCase.count : null
  if (counts.length === 0) return null
  return (
    <ol className={cn("grid grid-cols-3 divide-x", className)}>
      {counts.map((count) => {
        const ruled = verdict?.counts.find((one) => one.count === count.count)
        const standing = ruled
          ? null
          : onCount === count.count
            ? "Being questioned"
            : onCount !== null && count.count < onCount
              ? "Heard"
              : null
        return (
          <li key={count.count} className="min-w-0 space-y-1 p-2.5 sm:p-4">
            <div className="flex flex-col items-start gap-1 sm:min-h-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
              <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                Count {count.count}
              </p>
              <span className="flex items-center gap-1.5">
                {amended.has(count.count) ? (
                  <span
                    key={`amended-${count.count}`}
                    className={cn(TAG, "court-pop border-primary text-primary")}
                  >
                    Amended
                  </span>
                ) : null}
                {ruled ? (
                  <span
                    className={cn(
                      TAG,
                      "court-pop",
                      VERDICT_TONE[ruled.verdict] ?? ""
                    )}
                  >
                    {VERDICT_WORDS[ruled.verdict] ?? ruled.verdict}
                  </span>
                ) : standing ? (
                  <span
                    className={cn(
                      TAG,
                      standing === "Being questioned"
                        ? "border-primary text-primary"
                        : "border-foreground/30 text-muted-foreground"
                    )}
                  >
                    {standing === "Being questioned" ? (
                      <>
                        <span className="sm:hidden">Now</span>
                        <span className="hidden sm:inline">{standing}</span>
                      </>
                    ) : (
                      standing
                    )}
                  </span>
                ) : null}
              </span>
            </div>
            <p className="font-heading text-sm leading-tight font-semibold sm:text-lg">
              {COUNT_TITLES[count.count] ?? "The charge"}
            </p>
            <p
              key={count.charge}
              className="court-line line-clamp-2 hidden text-sm text-muted-foreground sm:block"
            >
              {count.charge}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
