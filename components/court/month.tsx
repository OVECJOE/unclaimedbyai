// A month at court, read at a glance: three figures built the same way, each a
// big number and the parts that make it up, then where every open case stands.
import Link from "next/link"
import type { CourtStats } from "@/lib/court"
import { cn } from "@/lib/utils"

const EYEBROW = "text-[0.6875rem] font-semibold tracking-widest uppercase"

const STANDING: [key: string, label: string][] = [
  ["hearing", "At the hearing"],
  ["in_trial", "In trial"],
  ["awaiting_evidence", "Awaiting evidence"],
  ["at_deliberation", "With the jury"],
  ["adjourned", "Adjourned"],
]

type Part = { label: string; value: number }

function Figure({
  title,
  value,
  unit,
  parts,
  of,
  children,
}: {
  title: string
  value: number
  unit: string
  parts: Part[]
  /** What the bars are measured against. */
  of: number
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col border bg-card">
      <div className="flex-1 space-y-5 p-5">
        <h3 className={cn(EYEBROW, "text-primary")}>{title}</h3>
        <p className="flex items-baseline gap-2">
          <span className="font-heading text-6xl leading-none">{value}</span>
          <span className="text-muted-foreground">{unit}</span>
        </p>
        <dl className="space-y-3">
          {parts.map((part) => (
            <div key={part.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <dt>{part.label}</dt>
                <dd className="font-semibold tabular-nums">{part.value}</dd>
              </div>
              <div aria-hidden className="h-1.5 bg-primary/10">
                <div
                  className="h-full bg-primary"
                  style={{
                    width: `${of > 0 ? Math.min(100, (part.value / of) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </dl>
      </div>
      <div className="border-t bg-primary/5 px-5 py-3 text-sm">{children}</div>
    </div>
  )
}

export default function CourtMonth({ stats }: { stats: CourtStats }) {
  const { verdicts } = stats
  const plan = stats.max_trials > 0
  return (
    <div className="space-y-3 lg:space-y-4">
      <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
        <Figure
          title="Cases"
          value={stats.opened}
          unit="opened"
          of={stats.opened}
          parts={[
            { label: "Charged", value: stats.indicted },
            { label: "Dismissed at the hearing", value: stats.dismissed },
          ]}
        >
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="text-muted-foreground">Verdicts</span>
            <span>
              <b className="font-semibold">{verdicts.guilty}</b> guilty
            </span>
            <span>
              <b className="font-semibold">{verdicts.not_proven}</b> not proven
            </span>
            <span>
              <b className="font-semibold">{verdicts.dismissed}</b> dismissed
            </span>
          </p>
        </Figure>

        <Figure
          title="Trials"
          value={plan ? stats.trials_used : stats.trials}
          unit={plan ? `of ${stats.max_trials} in your plan` : "bought"}
          of={plan ? stats.max_trials : stats.trials}
          parts={
            plan
              ? [
                  { label: "Used", value: stats.trials_used },
                  { label: "Left this month", value: stats.trials_left },
                ]
              : [
                  {
                    label: "House judge",
                    value: Math.max(0, stats.trials - stats.visiting_trials),
                  },
                  { label: "Visiting judge", value: stats.visiting_trials },
                ]
          }
        >
          {plan ? (
            <p>
              <b className="font-semibold">{stats.visiting_trials}</b> with a
              visiting judge
            </p>
          ) : (
            <p className="text-muted-foreground">Paid for with credits</p>
          )}
        </Figure>

        <Figure
          title="Cost"
          value={stats.spent_credits}
          unit={stats.spent_credits === 1 ? "credit" : "credits"}
          of={stats.spent_credits}
          parts={[
            {
              label: "Trials and the court",
              value: Math.max(0, stats.spent_credits - stats.visiting_cost),
            },
            { label: "Visiting judges", value: stats.visiting_cost },
          ]}
        >
          <p className="text-muted-foreground">The hearing is always free</p>
        </Figure>
      </div>

      <div className="border bg-card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b px-5 py-3">
          <h3 className={cn(EYEBROW, "text-primary")}>Where cases stand</h3>
          <p className="text-sm">
            {stats.published} on{" "}
            <Link href="/court/docket" className="underline underline-offset-4">
              the public docket
            </Link>
          </p>
        </div>
        {/* In the order a case moves through them. */}
        <ol className="grid divide-y sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {STANDING.map(([key, label]) => {
            const count = stats.standing[key] ?? 0
            return (
              <li
                key={key}
                className={cn(
                  "flex items-center justify-between gap-3 px-5 py-3 sm:flex-col-reverse sm:items-start sm:justify-end sm:py-4",
                  count === 0 && "text-muted-foreground"
                )}
              >
                <span className="text-sm">{label}</span>
                <span
                  className={cn(
                    "font-heading text-3xl leading-none",
                    count > 0 && "text-primary"
                  )}
                >
                  {count}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
