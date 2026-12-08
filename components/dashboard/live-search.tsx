"use client"

import ChatView from "@/components/chat/chat-view"
import QuickFeedback from "@/components/feedback/quick-feedback"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { formatDateTime } from "@/lib/utils"
import {
  Alert02Icon,
  DotIcon,
  SquareLock02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
import GradingDistribution from "@/components/dashboard/grading-distribution"
import ScoreSummary from "@/components/dashboard/score-summary"
import ExportMenu from "@/components/dashboard/export-menu"
import ResultsTable from "@/components/dashboard/results-table"
import QueryUnfurl from "@/components/dashboard/query-unfurl"
import ShortageDialog from "@/components/dashboard/shortage-dialog"
import SearchResultsToolbar from "@/components/dashboard/search-results-toolbar"
import {
  ApiError,
  getSearchHeader,
  getSearchResults,
  getSearchSummary,
  listWatches,
  type PendingName,
  type SearchHeader,
  type SearchResultsPayload,
  type SearchSummaryPayload,
} from "@/lib/api"
import { API_ORIGIN } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { track } from "@/lib/analytics"
import { announceCompletion } from "@/lib/sound/announce"
import { playSound } from "@/lib/sound/engine"
import { toNameResultFromPayload } from "@/lib/result-mappers"

// Stage labels track the progress values the generation job writes:
// 5 sharpening, 15-45 name batches finishing one by one, 55 screening plus
// judge scoring, 70+ top-up rounds, 95 wrapping up.
const POLL_MS = 1500
// How often a lost connection is tried again.
const RETRY_MS = 8000

// The stream sends exactly the snapshot the three poll endpoints
// return — one frame per change instead of three requests per tick.
type StreamSnapshot = {
  header: SearchHeader
  summary: SearchSummaryPayload
  items: SearchResultsPayload["items"]
  pending: PendingName[]
}

const GENERATION_STAGES: { at: number; label: string }[] = [
  { at: 0, label: "Reading your brief" },
  { at: 5, label: "Sharpening your brief" },
  { at: 15, label: "Suggesting names" },
  { at: 55, label: "Screening live .com and handle lookups" },
  { at: 70, label: "Filling the shortlist" },
  { at: 95, label: "Wrapping up" },
]

function generationStage(progress: number): string {
  let label = GENERATION_STAGES[0].label
  for (const stage of GENERATION_STAGES) {
    if (progress >= stage.at) label = stage.label
  }
  return label
}

type LiveSearchProps = {
  searchId: number
  sid?: string
  visitor?: boolean
  onSignUp?: () => void
  onRetry?: () => void
  metaAction?: React.ReactNode
  availableOnly: boolean
  sort: string
  q?: string
  homeHref: string
  homeLabel: string
  historyHref?: string
  detailBase?: string | null
  banner?: React.ReactNode
  initialWatched?: Record<string, number>
  initialHeader: SearchHeader
  initialSummary: SearchSummaryPayload
  initialItems: SearchResultsPayload["items"]
  initialPending: PendingName[]
}

export default function LiveSearch({
  searchId,
  sid,
  visitor,
  onSignUp,
  onRetry,
  metaAction,
  availableOnly,
  sort,
  q,
  homeHref,
  homeLabel,
  historyHref,
  detailBase,
  banner,
  initialWatched,
  initialHeader,
  initialSummary,
  initialItems,
  initialPending,
}: LiveSearchProps) {
  const [header, setHeader] = useState(initialHeader)
  const [summary, setSummary] = useState(initialSummary)
  const [items, setItems] = useState(initialItems)
  const [pending, setPending] = useState(initialPending)
  const [filters, setFilters] = useState({
    availableOnly,
    sort,
    q: q ?? "",
  })
  const [paused, setPaused] = useState(false)
  const [creditShortage, setCreditShortage] = useState(false)
  const [watched, setWatched] = useState<Record<string, number>>(
    initialWatched ?? {}
  )
  const failuresRef = useRef(0)
  const refreshSeqRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // True while a stream frame arrived recently: the polling interval
  // keeps running but stands down, so the two transports never fight.
  const streamingRef = useRef(false)
  const [expired, setExpired] = useState(false)

  // Stars should reflect the account's current watches even when the
  // results component remounts on a filter change. Anonymous visitors
  // have no session to read, so the call is skipped entirely.
  useEffect(() => {
    if (sid || visitor) return
    let cancelled = false
    listWatches()
      .then((data) => {
        if (cancelled) return
        const map: Record<string, number> = {}
        for (const item of data.items) map[item.name] = item.id
        setWatched(map)
      })
      .catch(() => {
        // The server-rendered seed stays in place.
      })
    return () => {
      cancelled = true
    }
  }, [sid, visitor])

  const generating = header.generation.status === "generating"
  const rounds = header.rounds ?? []
  // Searches made from a brief read as a conversation. Single-name checks,
  // and searches older than saved rounds, keep the plain results page.
  const chat = rounds.length > 0
  const active =
    generating ||
    rounds.some((round) => round.status === "generating") ||
    pending.length > 0

  // The settle is the emotional peak of the whole product, so it is
  // sounded like one: a shimmer when the first names land, a warm
  // chord when the shortlist finishes, a muted fall when the run
  // fails. If the tab is in the background, the title carries the
  // news instead, and the chord plays when the visitor comes back.
  const prevActiveRef = useRef(active)
  const sawWorkRef = useRef(false)
  const sawNamesRef = useRef(header.name_count > 0)
  useEffect(() => {
    const wasActive = prevActiveRef.current
    prevActiveRef.current = active
    if (active) {
      sawWorkRef.current = true
      return
    }
    if (!wasActive) return
    if (header.generation.status === "failed") {
      playSound("error", `search:${searchId}`)
      track("search_failed")
      return
    }
    track("search_complete", String(header.name_count))
    const flash =
      header.name_count === 1
        ? "Your name is ready"
        : `${header.name_count} names are ready`
    announceCompletion(`search:${searchId}`, flash)
  }, [active, header.generation.status, header.name_count, searchId])
  useEffect(() => {
    if (sawNamesRef.current || header.name_count === 0) return
    sawNamesRef.current = true
    if (sawWorkRef.current || generating) {
      playSound("reveal", `search:${searchId}`)
    }
  }, [header.name_count, generating, searchId])

  function syncUrl(next: { availableOnly: boolean; sort: string; q: string }) {
    const params = new URLSearchParams(window.location.search)
    if (next.availableOnly) params.set("available", "1")
    else params.delete("available")
    if (next.sort && next.sort !== "overall-score-high-to-low")
      params.set("sort", next.sort)
    else params.delete("sort")
    if (next.q) params.set("q", next.q)
    else params.delete("q")
    const query = params.toString()
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    )
  }

  function applyFilters(patch: {
    availableOnly?: boolean
    sort?: string
    q?: string
  }) {
    const next = { ...filters, ...patch }
    setFilters(next)
    syncUrl(next)
    refreshWith(next).catch((error) => {
      toastApiError(error, "Couldn't refresh the results. Try again.")
    })
  }

  async function refreshWith(
    f: { availableOnly: boolean; sort: string; q: string },
    signal?: AbortSignal
  ): Promise<boolean> {
    const seq = ++refreshSeqRef.current
    const [nextHeader, nextSummary, nextResults] = await Promise.all([
      getSearchHeader(searchId, sid, signal),
      getSearchSummary(searchId, sid, signal),
      getSearchResults(searchId, {
        availableOnly: f.availableOnly,
        sort: f.sort,
        q: f.q || undefined,
        anonSessionId: sid,
        signal,
      }),
    ])
    if (signal?.aborted || refreshSeqRef.current !== seq) return false
    failuresRef.current = 0
    setPaused(false)
    setExpired(false)
    setHeader(nextHeader)
    setSummary(nextSummary)
    setItems(nextResults.items)
    setPending(nextResults.pending)
    return true
  }

  async function refresh(signal?: AbortSignal): Promise<boolean> {
    return refreshWith(filters, signal)
  }

  useEffect(() => {
    if (!active || paused) return
    const controller = new AbortController()
    timerRef.current = setInterval(() => {
      // A phone drops requests from a page that is out of sight; that is
      // not a lost connection.
      if (document.hidden) return
      // The stream is live and feeding us snapshots; polling is the
      // fallback, not the default.
      if (streamingRef.current) return
      refresh(controller.signal).catch((error) => {
        if (error instanceof ApiError && error.status === 429) return
        if (error instanceof ApiError && error.status === 401) {
          if (timerRef.current) clearInterval(timerRef.current)
          setExpired(true)
          setPaused(true)
          return
        }
        failuresRef.current += 1
        if (failuresRef.current >= 3) {
          if (timerRef.current) clearInterval(timerRef.current)
          setPaused(true)
        }
      })
    }, POLL_MS)
    return () => {
      controller.abort()
      if (timerRef.current) clearInterval(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, searchId, sid, filters])

  // A lost connection mends itself: try again on a timer, and at once
  // when the network returns or the page is looked at again.
  useEffect(() => {
    if (!paused || expired) return
    const controller = new AbortController()
    const retry = () => {
      if (document.hidden) return
      refresh(controller.signal).catch((error) => {
        if (error instanceof ApiError && error.status === 401) setExpired(true)
      })
    }
    const timer = setInterval(retry, RETRY_MS)
    window.addEventListener("online", retry)
    document.addEventListener("visibilitychange", retry)
    return () => {
      controller.abort()
      clearInterval(timer)
      window.removeEventListener("online", retry)
      document.removeEventListener("visibilitychange", retry)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, expired, searchId, sid, filters])

  // Live results ride a single server-sent-events connection while the
  // run is active: one request narrates the whole settle instead of a
  // triple-poll every 1.5 seconds. Credentialed against the API origin,
  // so the session cookie and the anonymous id behave exactly as they
  // do for polling. If anything along the way cannot stream — an old
  // backend, a buffering proxy, a dropped connection — the interval
  // above is already ticking and takes the wheel again; this is an
  // upgrade to the transport we had, never a dependency on it.
  useEffect(() => {
    if (!active || paused || typeof EventSource === "undefined") return
    const params = new URLSearchParams()
    if (filters.availableOnly) params.set("available_only", "true")
    if (filters.sort) params.set("sort", filters.sort)
    if (filters.q) params.set("q", filters.q)
    if (sid) params.set("anon_session_id", sid)
    const source = new EventSource(
      `${API_ORIGIN}/api/v1/searches/${searchId}/stream?${params.toString()}`,
      { withCredentials: true }
    )
    const standDown = () => {
      streamingRef.current = false
      source.close()
    }
    source.onmessage = (event) => {
      let snapshot: StreamSnapshot
      try {
        snapshot = JSON.parse(event.data) as StreamSnapshot
      } catch {
        return
      }
      streamingRef.current = true
      failuresRef.current = 0
      // Any poll already in flight carries older data than this frame.
      refreshSeqRef.current += 1
      setHeader(snapshot.header)
      setSummary(snapshot.summary)
      setItems(snapshot.items)
      setPending(snapshot.pending)
    }
    // The server closes with `done` once the run settles; it also
    // signals mid-stream refusals (a retired search, an expired
    // session) as `error`, and the polling path renders the page's
    // answer for those. Both mean "hand back to polling".
    source.addEventListener("done", standDown)
    source.addEventListener("error", standDown)
    return standDown
  }, [active, paused, searchId, sid, filters])

  const results = items.map(toNameResultFromPayload)
  const noNamesYet = header.name_count === 0
  // It floats over the conversation, so it needs a solid background.
  const pausedNotice = paused ? (
    <div role="alert" className="bg-background shadow-lg">
      <div className="flex items-center gap-3 border border-destructive bg-destructive/15 p-3 text-sm">
        <HugeiconsIcon
          icon={expired ? SquareLock02Icon : Alert02Icon}
          className="size-5 shrink-0 text-destructive"
        />
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {expired ? "You were signed out" : "Connection lost"}
          </p>
          <p className="text-muted-foreground">
            {expired
              ? "Sign in to keep this search up to date."
              : "Trying again. This page may be out of date."}
          </p>
        </div>
        {expired ? (
          <Button size="sm" className="shrink-0" asChild>
            <Link href="/auth">Sign in</Link>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 border-foreground/30"
            onClick={() => {
              refresh().catch((error) => {
                toastApiError(error, "Still no connection.")
              })
            }}
          >
            Retry
          </Button>
        )}
      </div>
    </div>
  ) : null
  const shortage = (
    <ShortageDialog
      open={creditShortage}
      kind="credits"
      onOpenChange={(next) => {
        if (!next) setCreditShortage(false)
      }}
    />
  )
  function changed() {
    refresh().catch(() => {
      // Poll loop picks it up on the next tick.
    })
  }

  if (chat) {
    return (
      <>
        <ChatView
          searchId={searchId}
          visitor={visitor}
          onSignUp={onSignUp}
          onRetry={onRetry}
          homeHref={homeHref}
          header={header}
          rounds={rounds}
          summary={summary}
          results={results}
          pending={pending}
          filters={filters}
          onFilters={applyFilters}
          watched={watched}
          onChanged={changed}
          onShortage={
            sid || visitor ? undefined : () => setCreditShortage(true)
          }
          meta={
            <>
              <span>
                {header.name_count} {header.name_count === 1 ? "name" : "names"}
              </span>
              <span>{formatDateTime(header.created_at)}</span>
              {metaAction}
            </>
          }
          notice={pausedNotice}
          banner={
            <>
              {!active && rounds.at(-1)?.status === "ready" ? (
                <QuickFeedback
                  key={rounds.length}
                  kind="ideas"
                  searchId={searchId}
                  round={rounds.length}
                  since={header.created_at}
                />
              ) : null}
              {banner}
            </>
          }
        />
        {shortage}
      </>
    )
  }

  return (
    <div className="space-y-8">
      <Breadcrumb>
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink href={homeHref} className="text-primary">
              {homeLabel}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {historyHref ? (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink href={historyHref} className="text-primary">
                  History
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          ) : null}
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{header.query}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="space-y-1">
        {header.name_count === 1 && !header.brief_summary ? (
          <h1 className="font-heading text-4xl font-semibold md:text-5xl">
            Report for{" "}
            <span className="text-primary">&ldquo;{header.query}&rdquo;</span>
          </h1>
        ) : (
          <QueryUnfurl query={header.query} />
        )}
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-xs text-muted-foreground">
            {header.name_count === 1 && !header.brief_summary
              ? "One name, checked live"
              : `${header.name_count} names generated`}
          </span>
          <HugeiconsIcon icon={DotIcon} />
          <span className="text-xs text-muted-foreground">
            {formatDateTime(header.created_at)}
          </span>
        </div>
        {header.brief_summary || header.brief_attributes ? (
          <div className="space-y-1.5">
            {header.brief_summary ? (
              <p className="max-w-prose text-sm text-muted-foreground italic">
                &ldquo;{header.brief_summary}&rdquo;
              </p>
            ) : null}
            {(["audience", "tone", "category"] as const).map((key) =>
              header.brief_attributes?.[key] ? (
                <span
                  key={key}
                  className="border px-1.5 py-0.5 text-xs text-muted-foreground not-last:mr-2"
                >
                  <strong className="text-primary">[{key}]</strong>{" "}
                  {header.brief_attributes[key]}
                </span>
              ) : null
            )}
          </div>
        ) : null}
        {generating ? (
          <p className="text-sm text-muted-foreground" role="status">
            {generationStage(header.generation.progress)}… results appear below
            as they arrive.
          </p>
        ) : null}
        {header.generation.status === "ready" &&
        header.brief_attributes?.shortfall ? (
          <p className="text-sm text-muted-foreground">
            This list is {header.brief_attributes.shortfall} short. We only list
            names whose .com we confirmed unregistered, and ran out of tries.
          </p>
        ) : null}
        {header.generation.status === "failed" && !noNamesYet ? (
          <p className="text-sm text-destructive" role="alert">
            {header.generation.error ??
              "Name generation failed. Try a new search from "}
            {header.generation.error ? null : (
              <Link href={homeHref} className="underline">
                {homeLabel}
              </Link>
            )}
          </p>
        ) : null}
      </div>
      {generating && noNamesYet ? (
        <div
          role="status"
          className="space-y-4 border border-dashed p-8 sm:text-center"
        >
          <p className="font-heading text-2xl">
            Generating names for &apos;{header.query}&apos;
          </p>
          <p className="text-sm text-muted-foreground">
            {generationStage(header.generation.progress)}… names land in the
            results below the moment they clear live screening, so the shortlist
            builds while you watch.
          </p>
          <div
            className="mx-auto h-2 w-full max-w-md bg-muted"
            role="progressbar"
            aria-valuenow={header.generation.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Generation progress"
          >
            <div
              className="h-full bg-primary transition-all duration-700"
              style={{ width: `${Math.max(5, header.generation.progress)}%` }}
            />
          </div>
        </div>
      ) : header.generation.status === "failed" && noNamesYet ? (
        <div
          role="alert"
          className="flex flex-col gap-6 border border-destructive/40 p-6 sm:p-8 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-xl space-y-2">
            <p className="font-heading text-2xl font-semibold">
              We couldn&apos;t come up with names this time
            </p>
            <p className="text-muted-foreground">
              Something went wrong on our side, so no names were made or
              checked. Try your idea again, or check a name you already have in
              mind.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
            <Button asChild>
              <Link
                href={`${homeHref}?mode=idea&brief=${encodeURIComponent(header.query)}`}
              >
                Try again
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`${homeHref}?mode=name`}>Check a name</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex w-full flex-col gap-6 md:flex-row">
            <div className="min-w-0 flex-1">
              <ScoreSummary summary={summary} />
            </div>
            <div className="min-w-0 flex-1">
              <GradingDistribution summary={summary} />
            </div>
          </div>
          {!active && header.generation.status === "ready" && !noNamesYet ? (
            <QuickFeedback
              kind={
                header.name_count === 1 && !header.brief_summary
                  ? "name"
                  : "ideas"
              }
              searchId={searchId}
              since={header.created_at}
            />
          ) : null}
          <div className="space-y-5">
            {pausedNotice}
            {/* Stays in view while the table scrolls, with the count of
                what the filters leave. */}
            <div className="sticky top-0 z-20 -mx-4 space-y-2 border-b bg-background/90 px-4 py-3 backdrop-blur-md md:top-0">
              <SearchResultsToolbar
                q={filters.q}
                availableOnly={filters.availableOnly}
                sort={filters.sort}
                onFilter={(next) => applyFilters({ q: next })}
                onChange={(patch) => applyFilters(patch)}
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  {results.length} of {header.name_count}{" "}
                  {header.name_count === 1 ? "name" : "names"}
                  {filters.availableOnly || filters.q ? ", filtered" : ""}
                </p>
                {sid || visitor ? null : (
                  <ExportMenu
                    searchId={searchId}
                    query={header.query}
                    results={results}
                  />
                )}
              </div>
            </div>
            <ResultsTable
              results={results}
              searchId={String(searchId)}
              pending={pending}
              anonSessionId={sid}
              detailBase={detailBase}
              watched={watched}
              onShortage={sid ? undefined : () => setCreditShortage(true)}
              onMutation={changed}
            />
            {banner}
          </div>
        </>
      )}
      {shortage}
    </div>
  )
}
