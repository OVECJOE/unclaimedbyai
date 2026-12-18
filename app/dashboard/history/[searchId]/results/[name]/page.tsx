import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons"
import { ScoreGauge } from "@/components/app/score-gauge"
import PackOffer from "@/components/check/pack-offer"
import CheckPlanEditor from "@/components/report/check-plan"
import AppStoreMatches from "@/components/dashboard/app-store-matches"
import CopySummaryButton from "@/components/dashboard/copy-summary-button"
import PaymentFlag from "@/components/dashboard/payment-flag"
import { WatchButton } from "@/components/dashboard/watch-button"
import ChatbotAnswers from "@/components/report/chatbot-answers"
import DomainBoard, { Domains } from "@/components/report/domain-board"
import HandleList from "@/components/report/handle-list"
import HeroLogo from "@/components/report/hero-logo"
import NameStrip from "@/components/report/name-strip"
import LogoPanel from "@/components/report/logo-panel"
import type { ListedName } from "@/components/report/name-list"
import NameStepper from "@/components/report/name-stepper"
import RunCheck from "@/components/report/run-check"
import ScoreBreakdown from "@/components/report/score-breakdown"
import ReportSection from "@/components/report/section"
import ReportSummary from "@/components/report/summary"
import { TierBadge } from "@/components/tier-badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { registrarLink } from "@/lib/affiliate"
import { CHECKS } from "@/components/chat/copy"
import { apiServer } from "@/lib/api-server"
import {
  ApiError,
  type AttemptItem,
  type CheckReport,
  type SearchDetail,
  type SearchResultsPayload,
  type WatchList,
} from "@/lib/api"
import { firstTab } from "@/lib/report-tiles"
import { nextStep, readReport } from "@/lib/report-view"
import { toTier } from "@/lib/result-mappers"
import { formatDateTime } from "@/lib/utils"

export const dynamic = "force-dynamic"

function daysSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 864e5)
}

function minutesSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 6e4
}

const EYEBROW =
  "text-xs font-semibold tracking-wider text-muted-foreground uppercase"

export default async function SearchResultNamePage({
  params,
  searchParams,
}: {
  params: Promise<{ searchId: string; name: string }>
  searchParams: Promise<{ [key: string]: string }>
}) {
  const { searchId, name } = await params
  const id = Number.parseInt(searchId, 10)
  if (!Number.isInteger(id)) notFound()
  const incoming = await searchParams
  const backParams = new URLSearchParams()
  for (const key of ["available", "sort", "q"]) {
    if (incoming[key]) backParams.set(key, incoming[key])
  }
  const suffix = backParams.size ? `?${backParams}` : ""
  const backHref = `/dashboard/history/${id}${suffix}`

  let search: SearchDetail
  let watches: WatchList | null
  try {
    ;[search, watches] = await Promise.all([
      apiServer<SearchDetail>(`/api/v1/searches/${id}`),
      apiServer<WatchList>("/api/v1/watches").catch(() => null),
    ])
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    if (error instanceof ApiError && error.status === 401) {
      // Signed out: the auth page is the door, and the carried path
      // brings the visitor back to this exact name after signing in.
      redirect(
        `/auth?next=${encodeURIComponent(`/dashboard/history/${id}/results/${name}`)}`
      )
    }
    throw error
  }

  const decodedName = decodeURIComponent(name)
  const nameItem = search.names.find(
    (item) => item.name.toLowerCase() === decodedName.toLowerCase()
  )
  if (!nameItem) notFound()

  const hrefFor = (value: string) =>
    `/dashboard/history/${id}/results/${encodeURIComponent(value)}${suffix}`
  const selfHref = hrefFor(nameItem.name)
  const watch = watches?.items.find(
    (item) => item.name.toLowerCase() === nameItem.name.toLowerCase()
  )

  // Checked names by score, then the rest in the order they were found.
  const listed: ListedName[] = [...search.names]
    .sort(
      (a, b) =>
        (b.latest_check?.overall_score ?? -1) -
        (a.latest_check?.overall_score ?? -1)
    )
    .map((item) => ({
      id: item.id,
      name: item.name,
      score: item.latest_check?.overall_score ?? null,
      mark: item.mark ?? null,
      href: hrefFor(item.name),
    }))
  const at = listed.findIndex((item) => item.id === nameItem.id)
  const previous = listed[at - 1] ?? null
  const next = listed[at + 1] ?? null

  const latest = nameItem.latest_check
  let report: CheckReport | null = null
  let attempts: AttemptItem[] = []
  let job: SearchResultsPayload["pending"][number]["job"] = null
  if (latest) {
    attempts = await apiServer<AttemptItem[]>(
      `/api/v1/names/${nameItem.id}/checks`
    ).catch(() => [])
    // An earlier report can be asked for, but only one of this name's own.
    const asked = attempts.find((item) => item.public_id === incoming.check)
    try {
      report = await apiServer<CheckReport>(
        `/api/v1/reports/${asked?.public_id ?? latest.public_id}`
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) notFound()
      throw error
    }
  } else {
    const results = await apiServer<SearchResultsPayload>(
      `/api/v1/searches/${id}/results?q=${encodeURIComponent(nameItem.name)}`
    ).catch(() => null)
    job = results?.pending.find((item) => item.id === nameItem.id)?.job ?? null
  }

  const view = report ? readReport(report) : null
  const hasLogo = Boolean(nameItem.mark?.art)
  const step = view ? nextStep(view, nameItem.name) : null
  const domain = `${nameItem.name.toLowerCase()}.com`
  const buyHref = step?.buy
    ? (registrarLink("report-domains", domain)?.href ??
      `https://www.namecheap.com/domains/registration/results.aspx?domain=${domain}`)
    : null
  const tier = report ? toTier(report.overall_risk_level) : null
  const older = report !== null && report.attempt_no !== latest?.attempt_no
  // A high score does not make a keeper of a name we say to drop.
  const keeper =
    report !== null && report.overall_score >= 80 && step?.buy === true
  // Names get claimed while you decide: say how old the answer is, and
  // turn it amber once it has been a week.
  const ageDays = report ? daysSince(report.created_at) : 0
  const stale = ageDays >= 7
  const summaryText =
    report && view && step
      ? [
          `${nameItem.name}: ${report.overall_score} out of 100, ${tier}`,
          `Domains free: ${view.free.length ? view.free.map((d) => d.domain).join(", ") : "none"}`,
          `Handles free: ${view.openHandles} of ${view.countedHandles}`,
          view.apps
            ? `Apps with this or a close name: ${view.apps.length}`
            : "App stores: not checked",
          view.answered
            ? `Chatbots that already know the name: ${view.knowing} of ${view.answered}`
            : "Chatbots: no answer",
          `${step.title}. ${step.body}`,
        ].join("\n")
      : ""

  return (
    <>
      <div className="px-4 pt-2 pb-8 md:pt-8">
        <div className="mx-auto max-w-7xl space-y-4 md:space-y-6">
          <Suspense fallback={null}>
            <PaymentFlag />
          </Suspense>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard" className="text-primary">
                    Dashboard
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard/history">
                    History
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href={backHref} className="max-w-48 truncate">
                    {search.query}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{nameItem.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <NameStepper
              previous={
                previous ? { name: previous.name, href: previous.href } : null
              }
              next={next ? { name: next.name, href: next.href } : null}
            />
          </div>

          {older ? (
            <p className="border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
              This is an earlier check, from{" "}
              {formatDateTime(report!.created_at)}.{" "}
              <Link href={selfHref} className="text-primary underline">
                See the latest one
              </Link>
            </p>
          ) : null}

          {listed.length > 1 ? (
            <NameStrip
              names={listed}
              current={nameItem.id}
              compareHref={backHref}
            />
          ) : null}

          <div className="grid items-start gap-4 md:gap-6">
            <div className="min-w-0 space-y-4 md:space-y-6">
              <div
                className={
                  hasLogo
                    ? "grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6"
                    : undefined
                }
              >
                {hasLogo ? (
                  <HeroLogo
                    name={nameItem.name}
                    design={nameItem.mark}
                    nameId={nameItem.id}
                  />
                ) : null}
                <div className="min-w-0">
                  <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3 border bg-card p-3 sm:p-6 md:gap-x-8">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h1 className="min-w-0 font-heading text-5xl leading-none font-semibold break-words text-primary md:text-6xl dark:text-foreground">
                          {nameItem.name}
                        </h1>
                        <WatchButton
                          name={nameItem.name}
                          searchId={id}
                          watchId={watch?.id ?? null}
                        />
                      </div>
                      {nameItem.about ? (
                        <p className="line-clamp-2 max-w-prose text-sm text-muted-foreground md:line-clamp-none md:text-lg">
                          {nameItem.about}
                        </p>
                      ) : null}
                    </div>
                    {report && tier ? (
                      <div className="flex flex-col items-center gap-2">
                        <span className="sm:hidden">
                          <ScoreGauge
                            score={report.overall_score}
                            tier={tier}
                            size={72}
                          />
                        </span>
                        <span className="hidden sm:block">
                          <ScoreGauge
                            score={report.overall_score}
                            tier={tier}
                          />
                        </span>
                        <TierBadge tier={tier} />
                      </div>
                    ) : null}
                    {report ? null : (
                      <p className="col-span-full border-t pt-3 text-sm text-muted-foreground">
                        {hasLogo
                          ? "Not checked yet. Run the check to see who already has this name."
                          : "Not checked yet. The check shows who already has this name, and draws its logo."}
                      </p>
                    )}
                  </header>

                  {report && view && step ? (
                    // The answer, joined to the name it is about.
                    <section
                      id="next-step"
                      aria-labelledby="next-step-title"
                      className="space-y-3 border border-t-0 bg-primary/5 p-3 sm:space-y-4 sm:p-6"
                    >
                      <div className="space-y-1">
                        {keeper ? (
                          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                            A keeper
                          </p>
                        ) : null}
                        <h2
                          id="next-step-title"
                          className="font-heading text-2xl font-semibold md:text-4xl"
                        >
                          {step.title}
                        </h2>
                        <p className="max-w-prose text-sm text-muted-foreground md:text-base">
                          {step.body}
                        </p>
                      </div>
                      {view.free.length && view.verdict !== "hard" ? (
                        <div className="hidden sm:block">
                          <Domains
                            items={view.free.slice(0, 3)}
                            placement={
                              keeper ? "keeper-card" : "report-domains"
                            }
                          />
                        </div>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-2">
                        {buyHref ? (
                          <Button
                            size="lg"
                            className="w-full sm:w-auto"
                            asChild
                          >
                            <a
                              href={buyHref}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                            >
                              Get {domain}
                              <HugeiconsIcon icon={ArrowUpRight01Icon} />
                            </a>
                          </Button>
                        ) : (
                          <Button
                            size="lg"
                            className="w-full sm:w-auto"
                            asChild
                          >
                            <Link href={backHref}>See your other names</Link>
                          </Button>
                        )}
                        <CopySummaryButton text={summaryText} />
                        <p className="min-w-0 flex-1 text-right text-xs text-muted-foreground max-sm:basis-full max-sm:text-center">
                          <span className="sm:hidden">
                            Checked{" "}
                            {formatDateTime(report.created_at).split(",")[0]}.
                          </span>
                          <span
                            className={`hidden sm:inline ${stale ? "font-medium text-amber-700 dark:text-amber-400" : ""}`}
                          >
                            Checked {formatDateTime(report.created_at)}
                            {ageDays >= 1
                              ? `, ${ageDays} ${ageDays === 1 ? "day" : "days"} ago`
                              : ", today"}
                            {stale ? ", worth checking again" : ""}.{" "}
                          </span>
                          <a
                            href="#this-check"
                            className="block text-primary underline sm:inline"
                          >
                            Check again
                          </a>
                        </p>
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>

              {hasLogo || report ? (
                <LogoPanel
                  name={nameItem.name}
                  nameId={nameItem.id}
                  design={nameItem.mark}
                  canDraw
                  coming={
                    report !== null && minutesSince(report.created_at) < 5
                  }
                />
              ) : null}

              {report && view && view.verdict !== "hard" ? (
                <PackOffer
                  name={nameItem.name}
                  design={nameItem.mark ?? null}
                />
              ) : null}

              {report && view ? (
                <>
                  <Tabs
                    key={report.id}
                    defaultValue={firstTab(view)}
                    className="gap-0"
                  >
                    <ReportSummary
                      view={view}
                      nameId={older ? null : nameItem.id}
                    />
                    <div className="border border-t-0 bg-card">
                      <TabsContent value="domains">
                        <ReportSection
                          id="domains"
                          title="Web addresses"
                          note="Tap one to see it at a registrar."
                        >
                          <DomainBoard view={view} />
                        </ReportSection>
                      </TabsContent>
                      <TabsContent value="handles">
                        <ReportSection
                          id="handles"
                          title="Social usernames"
                          flush
                        >
                          <HandleList
                            name={nameItem.name}
                            socials={report.socials}
                          />
                        </ReportSection>
                      </TabsContent>
                      <TabsContent value="apps">
                        <ReportSection id="apps" title="App stores">
                          <AppStoreMatches
                            name={nameItem.name}
                            apps={report.apps}
                          />
                        </ReportSection>
                      </TabsContent>
                      <TabsContent value="chatbots">
                        <ReportSection
                          id="chatbots"
                          title="What chatbots think"
                        >
                          <ChatbotAnswers
                            rows={report.ai}
                            chatbots={report.chatbots}
                            verdict={view.verdict}
                            answered={view.answered}
                          />
                        </ReportSection>
                      </TabsContent>
                    </div>
                  </Tabs>
                </>
              ) : (
                <section className="space-y-5 border bg-card p-4 sm:p-6">
                  <RunCheck
                    key={nameItem.id}
                    nameId={nameItem.id}
                    name={nameItem.name}
                    searchId={id}
                    latestAttempt={0}
                    reportHref={selfHref}
                    initialJob={job}
                    className="sm:max-w-sm"
                  />
                  <CheckPlanEditor searchId={id} />
                  <div className="space-y-2">
                    <h2 className={EYEBROW}>What the check looks at</h2>
                    <dl className="grid gap-px border bg-border sm:grid-cols-2">
                      {CHECKS.map((item) => (
                        <div
                          key={item.key}
                          className="bg-card p-4 last:odd:sm:col-span-2"
                        >
                          <dt className="font-heading text-xl font-semibold">
                            {item.label}
                          </dt>
                          <dd className="mt-1 text-sm text-muted-foreground">
                            {item.what}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </section>
              )}
              {report && latest ? (
                <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                  <div className="space-y-4 border bg-card p-4 sm:p-5">
                    <h2 className={EYEBROW}>How the score adds up</h2>
                    <p className="text-sm">{report.judgment}</p>
                    <ScoreBreakdown pillars={report.pillars} />
                  </div>
                  <div
                    id="this-check"
                    className="scroll-mt-32 space-y-3 border bg-card p-4 sm:p-5 lg:scroll-mt-6"
                  >
                    <h2 className={EYEBROW}>Is it still true?</h2>
                    <p className="text-sm text-muted-foreground">
                      Names get claimed while you decide. A fresh check beyond
                      your plan&apos;s allowance uses 1 credit.
                    </p>
                    <RunCheck
                      key={`${nameItem.id}-${latest.attempt_no}`}
                      nameId={nameItem.id}
                      name={nameItem.name}
                      searchId={id}
                      latestAttempt={latest.attempt_no}
                      reportHref={selfHref}
                    />
                    <CheckPlanEditor searchId={id} />
                    {attempts.length > 1 ? (
                      <ul className="divide-y border-y text-sm">
                        {attempts.map((item) => (
                          <li key={item.public_id}>
                            <Link
                              href={
                                item.public_id === latest.public_id
                                  ? selfHref
                                  : `${selfHref}${suffix ? "&" : "?"}check=${item.public_id}`
                              }
                              aria-current={
                                item.attempt_no === report.attempt_no
                                  ? "true"
                                  : undefined
                              }
                              className="flex min-h-11 items-center justify-between gap-3 hover:text-primary aria-[current]:font-semibold"
                            >
                              <span>{formatDateTime(item.created_at)}</span>
                              <span className="tabular-nums">
                                {item.overall_score} of 100
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              ) : null}
              {report ? (
                <p className="text-xs text-muted-foreground">
                  No check can tell you a name is clear of trademarks. Search
                  your trademark office before you commit.
                </p>
              ) : null}
              {listed.length > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border bg-card p-4 sm:px-5">
                  <div className="space-y-1">
                    <h2 className={EYEBROW}>Is the idea itself sound?</h2>
                    <p className="text-sm text-muted-foreground">
                      A good name does not save a weak idea. Put it on trial
                      before you commit.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="max-sm:w-full"
                    asChild
                  >
                    <Link
                      href={`/dashboard/court/new?brief=${encodeURIComponent(search.query.slice(0, 400))}`}
                    >
                      Put the idea on trial
                    </Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {previous || next ? (
        // On a phone, moving between names stays within reach, above the
        // tab bar.
        <nav
          aria-label="Move between names"
          className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 grid grid-cols-2 gap-px border-t bg-border md:bottom-0 lg:hidden"
        >
          {[previous, next].map((item, index) =>
            item ? (
              <Link
                key={item.id}
                href={item.href}
                className={`flex min-h-9 min-w-0 items-center gap-2 bg-background px-3 ${index ? "justify-end text-right" : ""}`}
              >
                {index ? null : (
                  <HugeiconsIcon
                    icon={ArrowLeft01Icon}
                    className="size-4 shrink-0"
                  />
                )}
                <span className="flex min-w-0 items-baseline gap-1.5">
                  <span className="shrink-0 text-[0.625rem] tracking-widest text-muted-foreground uppercase">
                    {index ? "Next" : "Previous"}
                  </span>
                  <span className="truncate font-heading text-base leading-tight font-semibold">
                    {item.name}
                  </span>
                </span>
                {index ? (
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="size-4 shrink-0"
                  />
                ) : null}
              </Link>
            ) : (
              <span key={index} className="bg-background" />
            )
          )}
        </nav>
      ) : null}
    </>
  )
}
