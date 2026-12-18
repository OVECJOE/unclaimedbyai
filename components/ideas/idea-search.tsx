"use client"

/**
 * An idea's names, read in the browser (only the browser holds the cookie
 * or key that opens them) and kept fresh while they are being made and
 * while their logos are designed.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import IdeaResults from "@/components/ideas/idea-results"
import { useTurnstile } from "@/components/public/turnstile"
import { Button } from "@/components/ui/button"
import {
  ApiError,
  getSearchHeader,
  getSearchResults,
  requestRound,
  stopRound,
  type SearchHeader,
  type SearchResultsPayload,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { ideaView, type IdeaName } from "@/lib/idea-view"

type Loaded = { header: SearchHeader; data: SearchResultsPayload }

/** How long logos are waited for once the names are in. */
const MARKS_WAIT_MS = 240_000

export default function IdeaSearch({
  searchId,
  previewKey,
  keep,
  onSignUp,
  onRetry,
}: {
  searchId: number
  /** Before any email: the key that opens these names. */
  previewKey?: string
  keep: React.ReactNode
  onSignUp: () => void
  onRetry: () => void
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  /** Logos that have not come in all this time are not waited for. */
  const [gaveUp, setGaveUp] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const turnstile = useTurnstile("anonymous_generate")
  const doneAt = useRef<number | null>(null)

  const read = useCallback(
    async (signal?: AbortSignal) => {
      const [header, data] = await Promise.all([
        getSearchHeader(searchId, previewKey, signal),
        getSearchResults(searchId, { anonSessionId: previewKey, signal }),
      ])
      return { header, data }
    },
    [searchId, previewKey]
  )

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let misses = 0
    const tick = async () => {
      try {
        const next = await read(controller.signal)
        misses = 0
        setLoaded(next)
        setFailed(false)
        const view = ideaView(next.header, next.data)
        if (view.running) doneAt.current = null
        else doneAt.current ??= Date.now()
        // The best names' logos are drawn after the names come: keep reading
        // until they are in, or long enough that the rest will not come. A
        // page opened on an old search waits no longer than that either.
        const late = Date.now() - (doneAt.current ?? 0) >= MARKS_WAIT_MS
        const waiting =
          view.running || (!late && view.names.some((name) => name.drawing))
        setGaveUp(!waiting)
        if (waiting) timer = setTimeout(tick, view.running ? 1500 : 3000)
      } catch (error) {
        if (controller.signal.aborted) return
        misses += 1
        if (misses >= 3 || (error instanceof ApiError && error.status < 500)) {
          setFailed(true)
          return
        }
        timer = setTimeout(tick, 2000 * misses)
      }
    }
    void tick()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [read, attempt])

  const view = useMemo(() => {
    if (!loaded) return null
    const read = ideaView(loaded.header, loaded.data)
    if (!gaveUp) return read
    const settled = (name: IdeaName) => ({ ...name, drawing: false })
    return {
      ...read,
      names: read.names.map(settled),
      rounds: read.rounds.map((round) => ({
        ...round,
        names: round.names.map(settled),
      })),
      top: read.top && settled(read.top),
    }
  }, [loaded, gaveUp])

  async function ask(request: string) {
    try {
      const sent = await turnstile.verify(
        (token) =>
          requestRound(searchId, {
            request,
            anon_session_id: previewKey,
            cf_turnstile_token: token,
          }),
        { waitMs: 30000 }
      )
      if (!sent) {
        toast.error("The human check did not finish. Try again.")
        return false
      }
      setAttempt((current) => current + 1)
      window.scrollTo({ top: 0, behavior: "smooth" })
      return true
    } catch (error) {
      if (error instanceof ApiError && error.status === 402) {
        toast.error("A new round costs 1 credit and you have none.")
      } else {
        toastApiError(error, "The new round didn't start. Try again.")
      }
      return false
    }
  }

  async function stop() {
    try {
      await stopRound(searchId, previewKey)
      setAttempt((current) => current + 1)
    } catch (error) {
      toastApiError(error, "Couldn't stop it. Try again.")
    }
  }

  if (failed && !loaded) {
    return (
      <section className="px-4 py-24">
        <div className="mx-auto max-w-7xl space-y-6">
          <h1 className="font-heading text-6xl leading-[0.95] tracking-tight">
            Your names did not load.
          </h1>
          <p className="max-w-xl text-xl text-muted-foreground">
            They are saved. Check your connection and try again.
          </p>
          <Button
            size="lg"
            className="max-sm:w-full"
            onClick={() => {
              setFailed(false)
              setAttempt((current) => current + 1)
            }}
          >
            Try again
          </Button>
        </div>
      </section>
    )
  }

  if (!loaded || !view) {
    return (
      <IdeaResults
        view={ideaView(
          {
            id: searchId,
            query: "",
            category: "",
            name_count: 0,
            checked_count: 0,
            generation: { status: "generating", progress: 2, error: null },
            created_at: "",
          },
          { items: [], pending: [] }
        )}
        query=""
        crowded={[]}
        refine={null}
        visitor={!!previewKey}
        keep={null}
        onAsk={async () => false}
        onStop={() => undefined}
        onRetry={onRetry}
        onSignUp={onSignUp}
      />
    )
  }

  return (
    <>
      <IdeaResults
        view={view}
        query={loaded.header.query}
        crowded={loaded.header.brief_attributes?.market?.crowded ?? []}
        refine={loaded.header.refine ?? null}
        visitor={!!previewKey}
        keep={view.names.length ? keep : null}
        onAsk={ask}
        onStop={() => void stop()}
        onRetry={onRetry}
        onSignUp={onSignUp}
      />
      {turnstile.widget}
    </>
  )
}
