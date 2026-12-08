import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import CaseList from "@/components/court/case-list"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import DashboardPageHeader from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import { GLASS } from "@/lib/glass"
import { cn } from "@/lib/utils"
import type { CaseList as CasePage, CourtStats } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Idea Court",
}

const FILTERS = [
  { value: "", label: "All" },
  { value: "trial", label: "In trial" },
  { value: "adjourned", label: "Adjourned" },
  { value: "hearing", label: "At the hearing" },
  { value: "closed", label: "Closed" },
]

const STANDING: Record<string, string> = {
  hearing: "at the hearing",
  in_trial: "in trial",
  awaiting_evidence: "awaiting evidence",
  at_deliberation: "at deliberation",
  adjourned: "adjourned",
}

function monthName(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString(undefined, {
    month: "long",
    timeZone: "UTC",
  })
}

function monthYear(month: string) {
  return month.slice(0, 4)
}

function monthShift(month: string, by: number) {
  const date = new Date(`${month}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + by)
  return date.toISOString().slice(0, 7)
}

export default async function DashboardCourtPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; page?: string; month?: string }>
}) {
  const { state = "", page: rawPage, month = "" } = await searchParams
  const page = Math.max(Number.parseInt(rawPage ?? "", 10) || 1, 1)
  const query = (over: Record<string, string | number>) => {
    const params = new URLSearchParams()
    const kept = { state, month, page: page > 1 ? String(page) : "", ...over }
    for (const [key, value] of Object.entries(kept)) {
      if (value !== "" && value !== undefined) params.set(key, String(value))
    }
    return `?${params.toString()}`
  }

  let list: CasePage
  let stats: CourtStats
  try {
    ;[list, stats] = await Promise.all([
      apiServer<CasePage>(
        `/api/v1/courts?${new URLSearchParams({
          ...(state ? { state } : {}),
          ...(page > 1 ? { page: String(page) } : {}),
        })}`
      ),
      apiServer<CourtStats>(
        `/api/v1/courts/stats${month ? `?month=${encodeURIComponent(month)}` : ""}`
      ),
    ])
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    throw error
  }

  const standing = Object.entries(stats.standing).filter(
    ([, count]) => count > 0
  )
  const pages = Math.max(Math.ceil(list.total / 20), 1)

  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard" className="text-primary">
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Idea Court</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DashboardPageHeader
          title="Idea Court"
          description="Every case keeps its number and its record: the hearing, the trial, the jury and the verdict."
          actions={
            <Button asChild size="lg">
              <Link href="/dashboard/court/new">Start a new case</Link>
            </Button>
          }
        />

        <div className="space-y-4">
          <h2 className="font-heading text-2xl">How the month went</h2>

          <div
            className={cn(
              GLASS,
              "flex items-center justify-between gap-2 px-3 py-4 sm:px-5"
            )}
          >
            <Button variant="ghost" size="icon" asChild>
              <Link
                href={query({ month: monthShift(stats.month, -1), page: 1 })}
                aria-label={`The month before: ${monthName(monthShift(stats.month, -1))} ${monthYear(monthShift(stats.month, -1))}`}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
              </Link>
            </Button>
            <p className="text-center font-heading text-3xl leading-none tracking-tight sm:text-4xl">
              {monthName(stats.month)}{" "}
              <span className="text-muted-foreground">
                {monthYear(stats.month)}
              </span>
            </p>
            <Button variant="ghost" size="icon" asChild>
              <Link
                href={query({ month: monthShift(stats.month, 1), page: 1 })}
                aria-label={`The month after: ${monthName(monthShift(stats.month, 1))} ${monthYear(monthShift(stats.month, 1))}`}
              >
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border bg-card p-5">
              <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                Cases
              </p>
              <p className="mt-2 font-heading text-3xl">{stats.opened}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.dismissed} dismissed, {stats.indicted} indicted
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Verdicts: {stats.verdicts.guilty} guilty,{" "}
                {stats.verdicts.not_proven} not proven,{" "}
                {stats.verdicts.dismissed} dismissed
              </p>
            </div>
            <div className="border bg-card p-5">
              <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                Trials
              </p>
              <p className="mt-2 font-heading text-3xl">
                {stats.max_trials > 0
                  ? `${stats.trials_used} of ${stats.max_trials}`
                  : stats.trials}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.max_trials > 0
                  ? `${stats.trials_left} left in the plan this month`
                  : "bought with credits this month"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.visiting_trials} with a visiting judge
              </p>
            </div>
            <div className="border bg-card p-5">
              <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                What the court has cost
              </p>
              <p className="mt-2 font-heading text-3xl">
                {stats.spent_credits} credits
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.visiting_cost} of them on visiting judges. The hearing is
                always free.
              </p>
            </div>
            <div className="border bg-card p-5">
              <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                Where cases stand
              </p>
              {standing.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Nothing is open.
                </p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {standing.map(([key, count]) => (
                    <li
                      key={key}
                      className="flex items-baseline justify-between gap-3 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {STANDING[key] ?? key}
                      </span>
                      <span className="font-semibold">{count}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                {stats.published} on{" "}
                <Link
                  href="/court/docket"
                  className="underline underline-offset-4"
                >
                  the public docket
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-2xl">Your cases</h2>
            <nav aria-label="Filter cases" className="flex flex-wrap gap-2">
              {FILTERS.map((one) => (
                <Link
                  key={one.label}
                  href={query({ state: one.value, page: 1 })}
                  aria-current={state === one.value ? "page" : undefined}
                  className={`border px-3 py-1.5 text-sm ${
                    state === one.value
                      ? "border-primary bg-primary/5 font-semibold"
                      : ""
                  }`}
                >
                  {one.label}
                </Link>
              ))}
            </nav>
          </div>
          {list.cases.length === 0 ? (
            <div className="border bg-card p-5">
              <p className="font-heading text-xl">
                {state ? "No case here." : "The court has heard nothing yet."}
              </p>
              <p className="mt-2 text-muted-foreground">
                {state
                  ? "Nothing matches this filter. Try All."
                  : "Bring an idea and the clerk will look up who already builds it. The hearing is free."}
              </p>
            </div>
          ) : (
            <>
              <CaseList cases={list.cases} base="/dashboard/court" />
              {pages > 1 ? (
                <nav
                  aria-label="Pages"
                  className="flex items-center justify-between gap-3"
                >
                  {page > 1 ? (
                    <Link
                      href={query({ page: page - 1 })}
                      className="inline-flex items-center gap-1.5 underline underline-offset-4"
                    >
                      <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="size-4"
                      />
                      Newer cases
                    </Link>
                  ) : (
                    <span />
                  )}
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {pages}
                  </p>
                  {page < pages ? (
                    <Link
                      href={query({ page: page + 1 })}
                      className="inline-flex items-center gap-1.5 underline underline-offset-4"
                    >
                      Older cases
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        className="size-4"
                      />
                    </Link>
                  ) : (
                    <span />
                  )}
                </nav>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
