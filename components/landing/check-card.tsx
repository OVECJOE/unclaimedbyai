import ReportRows from "@/components/landing/report-rows"
import { TierBadge } from "@/components/tier-badge"
import type { Row } from "@/lib/landing-reports"
import { cn } from "@/lib/utils"

/** One group of a check card: a small title over its rows, or, while the
 *  answers are still out, a quiet placeholder of the same height. */
export function CheckGroup({
  title,
  rows,
  waiting = 3,
  hidden = false,
  animateKey,
}: {
  title: string
  /** null while the group's answers are still out. */
  rows: Row[] | null
  /** How many placeholder lines to hold the space with. */
  waiting?: number
  /** Kept in the layout but not shown (the demo reveals groups in turn). */
  hidden?: boolean
  /** Changing it replays the rows' entrance. */
  animateKey?: string | number
}) {
  return (
    <div className={cn("space-y-2.5", hidden && "invisible")}>
      <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {title}
      </p>
      {rows ? (
        <ReportRows key={animateKey} rows={rows} animate />
      ) : (
        <ul
          aria-label={`Checking ${title.toLowerCase()}`}
          className="space-y-2 font-mono text-[0.8125rem]"
        >
          {Array.from({ length: waiting }, (_, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-3 text-muted-foreground"
            >
              <span className="h-3 w-24 bg-muted motion-safe:animate-pulse" />
              <span>checking…</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** The four groups every check card shows: two columns when the card is
 *  wide enough to keep every label whole, one when it is not. */
export function CheckGroups({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container">
      <div className="grid gap-x-6 gap-y-6 p-4 sm:p-6 @lg:grid-cols-2">
        {children}
      </div>
    </div>
  )
}

/** The card's last line: what the check means, and its score. */
export function CheckVerdict({
  title,
  detail,
  score,
  tier,
  hidden = false,
  animateKey,
  children,
}: {
  title: string
  detail?: string
  score: number
  tier: string
  hidden?: boolean
  animateKey?: string | number
  /** Anything that follows the verdict, such as a link to the report. */
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-t bg-sidebar p-4 sm:p-6",
        hidden && "invisible"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-heading text-2xl leading-tight">{title}</p>
          {detail ? (
            <p className="text-sm text-muted-foreground">{detail}</p>
          ) : null}
        </div>
        <div
          key={animateKey}
          className="row-in flex shrink-0 flex-col items-center gap-1.5"
        >
          <span className="font-heading text-6xl leading-none text-primary tabular-nums">
            {score}
          </span>
          <TierBadge tier={tier} />
        </div>
      </div>
      {children}
    </div>
  )
}
