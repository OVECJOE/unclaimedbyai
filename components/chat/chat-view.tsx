"use client"

import { useState } from "react"
import ExportMenu, { shortlistKey } from "@/components/dashboard/export-menu"
import { useLocalList } from "@/lib/use-local-list"
import Link from "next/link"
import { toast } from "sonner"
import CompareBar from "@/components/dashboard/compare-bar"
import GradingDistribution from "@/components/dashboard/grading-distribution"
import ResultsTable, {
  toggleShortlist,
} from "@/components/dashboard/results-table"
import ScoreSummary from "@/components/dashboard/score-summary"
import SearchResultsToolbar from "@/components/dashboard/search-results-toolbar"
import { useTurnstile } from "@/components/public/turnstile"
import { Button } from "@/components/ui/button"
import {
  ApiError,
  requestRound,
  stopRound,
  type PendingName,
  type SearchHeader,
  type SearchRound,
  type SearchSummaryPayload,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import type { NameResult } from "@/lib/constants"
import { cn } from "@/lib/utils"
import FollowUpComposer, { quickChanges } from "./composer"
import { CHECKS, plural } from "./copy"
import NameSheet from "./name-sheet"
import RoundTurns, { listedIdeas } from "./round-turns"
import { followWriting } from "./stream"
import { Reply, SaidThen, UserTurn } from "./turns"

// The thread, its title bar and the composer share one column, so their
// edges line up like a conversation.
const COLUMN = "mx-auto w-full max-w-7xl px-4"

type Filters = { availableOnly: boolean; sort: string; q: string }

type ChatViewProps = {
  searchId: number
  /** A confirmed visitor without an account, known by their cookie. */
  visitor?: boolean
  onSignUp?: () => void
  /** Run a failed first search again; otherwise it restarts at home. */
  onRetry?: () => void
  homeHref: string
  header: SearchHeader
  rounds: SearchRound[]
  summary: SearchSummaryPayload
  results: NameResult[]
  pending: PendingName[]
  filters: Filters
  onFilters: (patch: Partial<Filters>) => void
  watched: Record<string, number>
  /** Fetch the search again after something changed. */
  onChanged: () => void
  onShortage?: () => void
  /** The line under the title: counts, date and any page actions. */
  meta: React.ReactNode
  notice?: React.ReactNode
  banner?: React.ReactNode
}

const key = (name: string) => name.toLowerCase()
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

function Progress({ value }: { value: number }) {
  return (
    <div
      className="h-2 w-full bg-muted"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Search progress"
    >
      <div
        className="h-full bg-primary transition-all duration-700"
        style={{ width: `${Math.max(5, value)}%` }}
      />
    </div>
  )
}

function resultsCopy(round: SearchRound, count: number) {
  const trace = round.trace
  const short = trace?.shortfall ?? 0
  const title =
    round.number === 1
      ? count === 1
        ? "Here is 1 name with a free .com"
        : `Here are ${count} names, all with a free .com`
      : `${plural(count, "more name")} with your changes`
  const parts: string[] = []
  if (trace?.stopped) {
    parts.push("I stopped here, as you asked.")
  } else if (short) {
    parts.push(
      `I was looking for ${count + short}. I only list names whose .com I confirmed unregistered, and ran out of tries.`
    )
  }
  if (round.number > 1) {
    parts.push("The names you already had stay.")
  }
  parts.push("Run the full check on any name; the first check on each is free.")
  return { title, text: parts.join(" ") }
}

export default function ChatView({
  searchId,
  visitor = false,
  onSignUp,
  onRetry,
  homeHref,
  header,
  rounds,
  summary,
  results,
  pending,
  filters,
  onFilters,
  watched,
  onChanged,
  onShortage,
  meta,
  notice,
  banner,
}: ChatViewProps) {
  // The public pages keep the site header; the dashboard has a side rail
  // and a bottom bar on phones.
  const publicPage = homeHref === "/"
  const [draft, setDraft] = useState("")
  const [busy, setBusy] = useState(false)
  const [openName, setOpenName] = useState<string | null>(null)
  // Starred names are kept in this browser, per search.
  const [shortlisted, setShortlisted] = useLocalList(shortlistKey(searchId))
  const turnstile = useTurnstile("anonymous_generate")

  const refine = header.refine
  const running =
    header.generation.status === "generating" ||
    rounds.some((round) => round.status === "generating")
  // A name belongs to the later round that listed it; the rest came from
  // the first.
  const later = new Map<string, number>()
  for (const round of rounds) {
    if (round.number === 1) continue
    for (const idea of listedIdeas(round.trace)) {
      later.set(key(idea.name), round.number)
    }
  }
  const inRound = (number: number) => (item: { name: string }) =>
    (later.get(key(item.name)) ?? 1) === number

  function openDetails() {
    if (!openName) return null
    const round = rounds.find((item) =>
      item.trace?.ideas.some((idea) => key(idea.name) === key(openName))
    )
    return {
      name: openName,
      idea: round?.trace?.ideas.find(
        (idea) => key(idea.name) === key(openName)
      ),
      round: round?.number,
      result: results.find((item) => key(item.name) === key(openName)),
      pending: pending.find((item) => key(item.name) === key(openName)),
    }
  }

  async function startRound(request: string) {
    setBusy(true)
    try {
      const sent = await turnstile.verify(
        (token) =>
          requestRound(searchId, {
            request,
            cf_turnstile_token: token,
          }),
        { waitMs: 30000 }
      )
      if (!sent) {
        toast.error(
          "The human check didn't complete. Finish the Cloudflare challenge and retry."
        )
        return false
      }
      followWriting()
      window.scrollTo({ top: document.documentElement.scrollHeight })
      onChanged()
      return true
    } catch (error) {
      if (error instanceof ApiError && error.status === 402 && onShortage) {
        onShortage()
      } else {
        toastApiError(error, "The new round didn't start. Try again.")
      }
      return false
    } finally {
      setBusy(false)
    }
  }

  async function stop() {
    setBusy(true)
    try {
      await stopRound(searchId)
      onChanged()
    } catch (error) {
      toastApiError(error, "Couldn't stop it. Try again.")
    } finally {
      setBusy(false)
    }
  }

  function table(
    number: number,
    roundResults: NameResult[],
    roundPending: PendingName[]
  ) {
    return (
      <div className="border bg-background/80 [&_td:first-child]:max-w-60">
        <ResultsTable
          searchId={String(searchId)}
          results={roundResults}
          pending={roundPending}
          visitor={visitor}
          watched={watched}
          onMutation={onChanged}
          onShortage={onShortage}
          onOpenName={setOpenName}
          shortlist={{
            names: shortlisted,
            toggle: (name) =>
              setShortlisted(toggleShortlist(shortlisted, name)),
          }}
          scoped={rounds.length > 1}
        />
      </div>
    )
  }

  function roundResults(round: SearchRound, instant: boolean) {
    const mine = results.filter(inRound(round.number))
    const waiting = pending.filter(inRound(round.number))
    const count = mine.length + waiting.length
    const first = round.number === 1
    if (round.status === "failed") {
      return (
        <Reply>
          <div role="alert" className="space-y-3">
            <h2 className="font-heading text-2xl leading-tight font-semibold">
              {first
                ? "I couldn't come up with names this time"
                : "That round did not finish"}
            </h2>
            <p className="max-w-prose text-sm text-muted-foreground">
              {sentence(round.error ?? "Something went wrong on our side")}
              {round.error?.includes("charged")
                ? ""
                : " You were not charged for it."}
            </p>
            {first ? (
              <div className="flex flex-wrap gap-2">
                {onRetry ? (
                  <Button onClick={onRetry}>Try again</Button>
                ) : (
                  <Button asChild>
                    <Link
                      href={`${homeHref}?mode=idea&brief=${encodeURIComponent(header.query)}`}
                    >
                      Try again
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link href={`${homeHref}?mode=name`}>Check a name</Link>
                </Button>
              </div>
            ) : null}
          </div>
        </Reply>
      )
    }
    // With a filter on, an empty table is the filter's doing.
    const filtered = Boolean(filters.q) || filters.availableOnly
    const listed = listedIdeas(round.trace).length
    const copy = resultsCopy(round, filtered ? listed : count || listed)
    return (
      <Reply>
        <SaidThen {...copy} instant={instant}>
          {first ? (
            <>
              <dl className="grid gap-x-6 gap-y-3 border bg-background/80 p-4 text-sm sm:grid-cols-2">
                {CHECKS.map((check) => (
                  <div key={check.key}>
                    <dt className="font-medium">{check.label}</dt>
                    <dd className="text-muted-foreground">{check.what}</dd>
                  </div>
                ))}
              </dl>
              {summary.total > 0 ? (
                <div className="flex w-full flex-col gap-6 md:flex-row">
                  <div className="min-w-0 flex-1">
                    <ScoreSummary summary={summary} />
                  </div>
                  <div className="min-w-0 flex-1 bg-background/80">
                    <GradingDistribution summary={summary} />
                  </div>
                </div>
              ) : null}
              <SearchResultsToolbar
                q={filters.q}
                availableOnly={filters.availableOnly}
                sort={filters.sort}
                onFilter={(q) => onFilters({ q })}
                onChange={onFilters}
              />
            </>
          ) : null}
          {count ? (
            table(round.number, mine, waiting)
          ) : (
            <p className="text-sm text-muted-foreground">
              No names here match your filter.
            </p>
          )}
        </SaidThen>
      </Reply>
    )
  }

  const signUp = (
    <button
      type="button"
      onClick={onSignUp}
      className="text-primary underline underline-offset-2"
    >
      Sign up
    </button>
  )
  function hint(): React.ReactNode {
    if (running) {
      return "Usually 1 to 2 minutes. You can leave this page; it keeps going."
    }
    if (!refine) return null
    if (refine.blocked === "sign_in") {
      return <>You used your free new round. {signUp} to keep going.</>
    }
    if (refine.blocked === "credits") {
      return (
        <>
          A new round costs 1 credit and you have none.{" "}
          <Link
            href="/dashboard/billing"
            className="text-primary underline underline-offset-2"
          >
            Get credits
          </Link>
        </>
      )
    }
    if (refine.blocked === "limit") {
      return "This search has had all its rounds. Start a new search."
    }
    if (!refine.free_left) return "Each new round now costs 1 credit."
    return (
      <>
        {plural(refine.free_left, "free new round")} left on this search.{" "}
        {visitor ? "Accounts get 2 per search." : "After that, 1 credit each."}
      </>
    )
  }
  const canRefine = Boolean(refine && !refine.blocked)
  const showComposer =
    running || Boolean(refine && refine.blocked !== "unavailable")
  const details = openDetails()

  return (
    <div className="flex min-h-[calc(100svh-8rem)] flex-col">
      <div
        className={cn(
          "sticky z-20 border-b bg-background/70 backdrop-blur-md",
          publicPage ? "top-16" : "top-0 max-md:static"
        )}
      >
        <div className={cn(COLUMN, "py-3")}>
          <div className="flex items-center justify-between gap-3">
            <h1 className="truncate font-medium" title={header.query}>
              {header.query}
            </h1>
            {visitor ? null : (
              <ExportMenu
                searchId={searchId}
                query={header.query}
                results={results}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {meta}
          </div>
        </div>
      </div>

      <div className={cn(COLUMN, "flex-1 space-y-8 pt-6 pb-10")}>
        {rounds.map((round) => {
          const mine = results.filter(inRound(round.number))
          const waiting = pending.filter(inRound(round.number))
          return (
            <div key={round.number} className="space-y-8">
              <UserTurn>{round.request ?? header.query}</UserTurn>
              <RoundTurns
                round={round}
                onName={setOpenName}
                live={
                  round.status === "generating" &&
                  (round.number === 1 || mine.length + waiting.length > 0) ? (
                    <div className="space-y-3">
                      {round.number === 1 ? (
                        <Progress value={header.generation.progress} />
                      ) : null}
                      {mine.length + waiting.length ? (
                        <>
                          <p className="text-sm text-muted-foreground">
                            Names appear here as soon as their .com is confirmed
                            free.
                          </p>
                          {table(round.number, mine, waiting)}
                        </>
                      ) : null}
                    </div>
                  ) : undefined
                }
              >
                {(instant) => roundResults(round, instant)}
              </RoundTurns>
            </div>
          )
        })}
        {banner}
      </div>

      {showComposer || notice ? (
        <div
          className={cn(
            "sticky z-30 pb-3",
            publicPage
              ? "bottom-[calc(var(--cookie-space,0px)+var(--compare-space,0px))]"
              : "bottom-[calc(4rem+env(safe-area-inset-bottom)+var(--cookie-space,0px)+var(--compare-space,0px))] md:bottom-[calc(var(--cookie-space,0px)+var(--compare-space,0px))]"
          )}
        >
          <div className={cn(COLUMN, "space-y-2")}>
            {notice}
            {showComposer ? (
              <FollowUpComposer
                changes={quickChanges(
                  header.brief_attributes?.market?.crowded,
                  header.query
                )}
                draft={draft}
                onDraft={setDraft}
                hint={hint()}
                disabled={!canRefine}
                running={running}
                busy={busy}
                onSubmit={startRound}
                onStop={() => void stop()}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {visitor ? null : (
        <CompareBar
          chosen={results.filter((result) => shortlisted.includes(result.name))}
          detailHref={(name) =>
            `/dashboard/history/${searchId}/results/${encodeURIComponent(name)}`
          }
          onRemove={(name) =>
            setShortlisted(toggleShortlist(shortlisted, name))
          }
          onClear={() => setShortlisted([])}
        />
      )}
      <NameSheet
        visitor={visitor}
        onSignUp={onSignUp}
        open={details}
        reportHref={
          visitor || !details
            ? null
            : `/dashboard/history/${searchId}/results/${encodeURIComponent(details.name)}`
        }
        onClose={() => setOpenName(null)}
        onMoreLike={
          canRefine
            ? (name) => {
                setDraft(`More like ${name}`)
                setOpenName(null)
              }
            : undefined
        }
        onChecked={onChanged}
        onShortage={onShortage}
      />
    </div>
  )
}
