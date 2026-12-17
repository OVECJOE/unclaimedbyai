"use client"

/**
 * A check while it runs, laid out like the answer it becomes: the headline
 * where the answer will be, the four readouts under it, the logo beside it.
 * Each answer shows the moment its registry or site gives it, and the
 * headline answers the .com question as soon as the .com is in. When the
 * check is done the page becomes the full answer in place.
 */
import { useRouter } from "next/navigation"
import { startTransition, useEffect, useRef, useState } from "react"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import {
  API_ORIGIN,
  ApiError,
  getSearchHeader,
  getSearchResults,
  searchByQuery,
  type PendingName,
  type SearchHeader,
  type SearchResultsPayload,
} from "@/lib/api"
import { platformName } from "@/lib/name-facts"
import { announceCompletion } from "@/lib/sound/announce"
import { cn, nameToSlug } from "@/lib/utils"
import type { Design } from "@/lib/wordmark"

type Items = SearchResultsPayload["items"]
type Answer = { key: string; label: string; free: boolean | null }

const POLL_MS = 1500

/** The search as it stands: one stream of snapshots while it runs, and
 *  polling underneath for whenever the stream cannot carry them. */
function useSearchLive(
  searchId: number,
  sid: string | undefined,
  initial: { header: SearchHeader; items: Items; pending: PendingName[] }
) {
  const [header, setHeader] = useState(initial.header)
  const [items, setItems] = useState(initial.items)
  const [pending, setPending] = useState(initial.pending)
  const [lost, setLost] = useState(false)
  const streaming = useRef(false)
  const failures = useRef(0)
  const active = header.generation.status === "generating" || pending.length > 0

  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    const timer = window.setInterval(async () => {
      if (document.hidden || streaming.current) return
      try {
        const [nextHeader, results] = await Promise.all([
          getSearchHeader(searchId, sid, controller.signal),
          getSearchResults(searchId, {
            anonSessionId: sid,
            signal: controller.signal,
          }),
        ])
        failures.current = 0
        setLost(false)
        setHeader(nextHeader)
        setItems(results.items)
        setPending(results.pending)
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 429) return
        failures.current += 1
        if (failures.current >= 3) setLost(true)
      }
    }, POLL_MS)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [active, searchId, sid])

  useEffect(() => {
    if (!active || typeof EventSource === "undefined") return
    const params = new URLSearchParams()
    if (sid) params.set("anon_session_id", sid)
    const source = new EventSource(
      `${API_ORIGIN}/api/v1/searches/${searchId}/stream?${params}`,
      { withCredentials: true }
    )
    const standDown = () => {
      streaming.current = false
      source.close()
    }
    source.onmessage = (event) => {
      try {
        const snapshot = JSON.parse(event.data) as {
          header: SearchHeader
          items: Items
          pending: PendingName[]
        }
        streaming.current = true
        failures.current = 0
        setLost(false)
        setHeader(snapshot.header)
        setItems(snapshot.items)
        setPending(snapshot.pending)
      } catch {
        // A frame that does not parse is skipped; the next one carries all.
      }
    }
    source.addEventListener("done", standDown)
    source.addEventListener("error", standDown)
    return standDown
  }, [active, searchId, sid])

  return { header, items, pending, active, lost }
}

const STEPS: Record<string, string> = {
  app_stores: "Looking through the app stores.",
  scoring: "Putting the answer together.",
}

function domainOf(name: string, tld: string) {
  return `${name.toLowerCase()}.${tld.replace(/^\./, "")}`
}

/** .com first, then the rest as they are named. */
function byCom(a: Answer, b: Answer) {
  return (
    Number(b.label.endsWith(".com")) - Number(a.label.endsWith(".com")) ||
    a.label.localeCompare(b.label)
  )
}

function Readout({
  label,
  value,
  stopped,
}: {
  label: string
  value: string | null
  /** Nothing more is coming: an answer not in was never given. */
  stopped?: boolean
}) {
  return (
    <div className="space-y-1">
      <dt className="text-sm">{label}</dt>
      <dd
        className={cn(
          "text-lg font-semibold",
          value === null && "font-normal text-muted-foreground"
        )}
      >
        {value ?? (stopped ? "Not checked" : "Checking…")}
      </dd>
    </div>
  )
}

function Answers({ title, rows }: { title: string; rows: Answer[] }) {
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{title}</h2>
      {rows.length ? (
        <ul className="grid border-t border-l sm:grid-cols-2">
          {rows.map((row) => (
            <li
              key={row.key}
              className="row-in flex items-baseline justify-between gap-3 border-r border-b px-3.5 py-2.5 text-sm"
            >
              <span className="truncate">{row.label}</span>
              <span
                className={cn(
                  "shrink-0 font-semibold",
                  row.free ? "text-emerald-700" : "text-rose-700"
                )}
              >
                {row.free ? "Free" : "Taken"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Asking now…</p>
      )}
    </section>
  )
}

export type LiveState = {
  name: string
  progress: number
  step: string | null
  domains: Answer[]
  socials: Answer[]
  models: number
  appsDone: boolean
  mark: Design | null
  /** Set when the check could not finish. */
  failed?: string | null
  /** In place of the usual headline, when there is something else to say. */
  title?: string
  /** The connection dropped; it is being tried again. */
  lost?: boolean
  done?: boolean
}

/** The page while a check starts, runs and finishes. */
export function LiveView({
  state,
  action,
}: {
  state: LiveState
  /** In place of the progress: a way on when the check stopped. */
  action?: React.ReactNode
}) {
  const { name, domains, socials } = state
  const com = domains.find((row) => row.label.endsWith(".com"))
  const free = (rows: Answer[]) => rows.filter((row) => row.free).length
  const answered = domains.length + socials.length + state.models
  const stopped = !!state.failed
  const anyAnswers = domains.length + socials.length > 0
  const headline = state.title
    ? state.title
    : state.failed
      ? `The check of ${name} stopped.`
      : com
        ? `${com.label} is ${com.free ? "free" : "taken"}.`
        : `Checking ${name}…`
  const detail = state.failed
    ? state.failed
    : state.lost
      ? "The connection dropped. Trying again; nothing is lost."
      : state.done
        ? "Done. Opening the full answer…"
        : ((state.step && STEPS[state.step]) ??
          "Asking each registry, social site and chatbot directly. Every answer shows the moment it comes in.")

  return (
    <>
      <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
          <div className="space-y-8">
            <div className="space-y-5">
              <p className="text-sm" role="status">
                {state.title
                  ? "Not checked"
                  : state.failed
                    ? "Not finished"
                    : state.done
                      ? "Checked just now"
                      : answered
                        ? `${answered} answer${answered === 1 ? "" : "s"} in`
                        : "Starting the check"}
              </p>
              <h1
                aria-live="polite"
                className="font-heading text-6xl leading-[0.95] tracking-tight break-words sm:text-7xl lg:text-8xl"
              >
                {headline}
              </h1>
              <p className="max-w-xl text-xl text-pretty text-muted-foreground">
                {detail}
              </p>
            </div>

            {state.title ? null : (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-4">
                <Readout
                  stopped={stopped}
                  label="Website addresses"
                  value={
                    domains.length
                      ? `${free(domains)} of ${domains.length} free`
                      : null
                  }
                />
                <Readout
                  stopped={stopped}
                  label="Usernames"
                  value={
                    socials.length
                      ? `${free(socials)} of ${socials.length} free`
                      : null
                  }
                />
                <Readout
                  stopped={stopped}
                  label="App stores"
                  value={state.appsDone ? "Looked through" : null}
                />
                <Readout
                  stopped={stopped}
                  label="AI chatbots"
                  value={
                    state.models
                      ? `${state.models} asked`
                      : state.done
                        ? "Free account to read"
                        : null
                  }
                />
              </dl>
            )}

            {action ?? (
              <div
                className="h-1.5 w-full bg-muted"
                role="progressbar"
                aria-label={`Checking ${name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={state.progress}
              >
                <div
                  className="h-full bg-primary transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.max(4, state.progress)}%` }}
                />
              </div>
            )}
          </div>

          {stopped && !state.mark ? null : (
            <figure className="relative overflow-hidden border shadow-2xl shadow-primary/20">
              {state.mark ? (
                <div className="row-in">
                  <Wordmark
                    name={name}
                    design={state.mark}
                    aspect={1.6}
                    fixed
                  />
                </div>
              ) : (
                <>
                  <div
                    className={cn(
                      "aspect-[1.6] w-full bg-muted",
                      !state.failed && "animate-pulse"
                    )}
                  />
                  <p className="absolute inset-x-0 bottom-0 border-t bg-card px-4 py-2.5 text-sm">
                    {state.failed
                      ? `No logo for ${name} yet.`
                      : `A logo for ${name} is designed once the check is in.`}
                  </p>
                </>
              )}
            </figure>
          )}
        </div>
      </section>

      {stopped && !anyAnswers ? null : (
        <section className="border-t px-4 py-12 md:py-16">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
            <Answers
              title="Website addresses"
              rows={[...domains].sort(byCom)}
            />
            <Answers title="Usernames" rows={socials} />
          </div>
        </section>
      )}
    </>
  )
}

/** The page while this search runs; it becomes the answer when done. */
export default function LiveCheck({
  name,
  searchId,
  sid,
  initialHeader,
  initialItems,
  initialPending,
}: {
  name: string
  searchId: number
  sid?: string
  initialHeader: SearchHeader
  initialItems: Items
  initialPending: PendingName[]
}) {
  const router = useRouter()
  const live = useSearchLive(searchId, sid, {
    header: initialHeader,
    items: initialItems,
    pending: initialPending,
  })
  const key = name.toLowerCase()
  const running = live.pending.find((row) => row.name.toLowerCase() === key)
  const finished = live.items.find((row) => row.name.toLowerCase() === key)
  const snapshot = running?.job?.snapshot
  const failedJob =
    running?.job && ["failed", "canceled"].includes(running.job.status)
  const failed =
    live.header.generation.status === "failed" || failedJob
      ? (running?.job?.error ??
        live.header.generation.error ??
        "Something went wrong on our side before every answer was in.")
      : null
  const done = !live.active && !!finished && !failed
  const opening = useRef(false)

  // Done: confirm the answer can be read, then become it. Asked the same
  // way the page asks, so arriving there never starts a second check.
  useEffect(() => {
    if (!done || opening.current) return
    opening.current = true
    announceCompletion(`search:${searchId}`, `${name} is checked`)
    let tries = 0
    let stop = false
    const open = async () => {
      while (!stop && tries < 12) {
        tries += 1
        const found = await searchByQuery(name).catch(() => null)
        const entry = found?.names.find((row) => row.name.toLowerCase() === key)
        if (entry?.latest_check) {
          startTransition(() => router.replace(`/check/${nameToSlug(name)}`))
          return
        }
        await new Promise((done) => window.setTimeout(done, 1000))
      }
    }
    void open()
    return () => {
      stop = true
    }
  }, [done, name, key, router, searchId])

  // Answers from the finished result when the snapshot is gone.
  const domains: Answer[] = (
    snapshot?.domains ??
    finished?.domains.filter((row) => row.available !== null) ??
    []
  ).map((row) => ({
    key: row.tld,
    label: domainOf(name, row.tld),
    free: row.available,
  }))
  const handle = key.replace(/[^a-z0-9_]/g, "")
  const socials: Answer[] = (
    snapshot?.socials ??
    finished?.socials.filter((row) => row.available !== null) ??
    []
  ).map((row) => ({
    key: row.platform,
    label: `@${handle} on ${platformName(row.platform)}`,
    free: row.available,
  }))
  const progress = done ? 100 : (running?.job?.progress ?? (finished ? 100 : 5))
  const step = running?.job?.current_step ?? null

  return (
    <LiveView
      state={{
        name,
        progress,
        step,
        domains,
        socials,
        models: snapshot?.ai?.models.length ?? 0,
        appsDone: done || progress >= 92,
        mark: running?.mark ?? finished?.mark ?? null,
        failed,
        lost: live.lost,
        done,
      }}
      action={
        failed ? (
          <Button
            size="lg"
            className="max-sm:w-full"
            onClick={() => router.push(`/check/${nameToSlug(name)}`)}
          >
            Check {name} again
          </Button>
        ) : undefined
      }
    />
  )
}
