"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import SearchFrame from "@/components/chat/frame"
import { Reply, SaidThen, UserTurn } from "@/components/chat/turns"
import LiveSearch from "@/components/dashboard/live-search"
import { useTurnstile } from "@/components/public/turnstile"
import { TableSkeleton } from "@/components/skeletons/shared"
import { Button } from "@/components/ui/button"
import {
  ApiError,
  getSearchHeader,
  getSearchResults,
  getSearchSummary,
  type SearchHeader,
  type SearchResultsPayload,
  type SearchSummaryPayload,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import {
  ideaKey,
  openIdea,
  sendIdeaCode,
  signUpFromIdea,
  startIdea,
  verifyIdeaCode,
  type IdeaState,
} from "@/lib/guest"
import { CodeAsk, EmailAsk } from "./email-gate"
import KeepNames from "./keep-names"

export type IdeaFilters = { availableOnly: boolean; sort: string; q?: string }

type Search = {
  header: SearchHeader
  summary: SearchSummaryPayload
  data: SearchResultsPayload
}

/** The same column the chat uses once names arrive. */
function Thread({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-7xl space-y-8 px-4 pt-6 pb-10">
      {children}
    </div>
  )
}

function Ask({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <Reply>
      <SaidThen key={title} instant title={title} text={text}>
        {children}
      </SaidThen>
    </Reply>
  )
}

/** The chat for a visitor's search, fetched in the browser because only
 *  the browser holds the cookie that opens it. */
function VisitorSearch({
  searchId,
  email,
  filters,
  onSignUp,
  onRetry,
  previewKey,
  gate,
}: {
  searchId: number
  email: string
  filters: IdeaFilters
  onSignUp: () => void
  onRetry: () => void
  /** Before any email: the key that opens these names. */
  previewKey?: string
  /** What stands in for the sign-up banner until the email is confirmed. */
  gate?: React.ReactNode
}) {
  const [search, setSearch] = useState<Search | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [first] = useState(filters)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      getSearchHeader(searchId, previewKey),
      getSearchSummary(searchId, previewKey),
      getSearchResults(searchId, { ...first, anonSessionId: previewKey }),
    ])
      .then(([header, summary, data]) => {
        if (!cancelled) setSearch({ header, summary, data })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [searchId, first, attempt, previewKey])

  if (failed) {
    return (
      <Thread>
        <Ask
          title="I couldn’t load your names"
          text="They are saved. Check your connection and try again."
        >
          <Button
            onClick={() => {
              setFailed(false)
              setAttempt((current) => current + 1)
            }}
          >
            Try again
          </Button>
        </Ask>
      </Thread>
    )
  }
  if (!search) {
    return (
      <SearchFrame>
        <TableSkeleton />
      </SearchFrame>
    )
  }
  return (
    <LiveSearch
      searchId={searchId}
      sid={previewKey}
      visitor={!previewKey}
      availableOnly={first.availableOnly}
      sort={first.sort}
      q={first.q}
      homeHref="/"
      homeLabel="Home"
      initialHeader={search.header}
      initialSummary={search.summary}
      initialItems={search.data.items}
      initialPending={search.data.pending}
      onSignUp={onSignUp}
      onRetry={onRetry}
      metaAction={
        <Button size="sm" onClick={onSignUp}>
          Sign up free
        </Button>
      }
      banner={gate ?? <KeepNames email={email} onSignUp={onSignUp} />}
    />
  )
}

/** The dashboard with this idea already typed in its box. */
function ideaInDashboard(brief: string | null | undefined): string {
  return brief
    ? `/dashboard?mode=idea&brief=${encodeURIComponent(brief)}`
    : "/dashboard"
}

export default function IdeaChat({
  id,
  filters,
}: {
  id: string
  filters: IdeaFilters
}) {
  const [idea, setIdea] = useState<IdeaState | null>(null)
  const [problem, setProblem] = useState<"missing" | "offline" | null>(null)
  /** Where the code went; null while it has not been sent. */
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const [resendIn, setResendIn] = useState(0)
  const [busy, setBusy] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const turnstile = useTurnstile("anonymous_generate")
  const router = useRouter()

  const show = useCallback((next: IdeaState) => {
    setIdea(next)
    setProblem(null)
    if (next.code_sent) {
      setSentTo((current) => current ?? "")
      setResendIn(next.resend_in)
    }
  }, [])

  const load = useCallback(
    () =>
      openIdea(id)
        .then(show)
        .catch((error) =>
          setProblem(
            error instanceof ApiError && error.status === 404
              ? "missing"
              : "offline"
          )
        ),
    [id, show]
  )

  useEffect(() => {
    void load()
  }, [load])

  async function send(email?: string) {
    setBusy(true)
    try {
      const sent = await turnstile.verify(
        (token) => sendIdeaCode(id, { email, cf_turnstile_token: token }),
        { waitMs: 30000 }
      )
      if (!sent) {
        toast.error("The human check did not finish. Try again.")
        return
      }
      setSentTo((current) => email ?? current ?? "")
      setResendIn(sent.resend_in)
      setCodeError(null)
      setRound((current) => current + 1)
      // Only ever sent by a local server that has no email set up.
      if (sent.debug_code) {
        toast.info(`Local code: ${sent.debug_code}`, { duration: 60000 })
      }
    } catch (error) {
      toastApiError(error, "The code didn't send. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function confirm(code: string) {
    setBusy(true)
    setCodeError(null)
    try {
      show(await verifyIdeaCode(id, code))
    } catch (error) {
      setCodeError(
        error instanceof ApiError
          ? error.message
          : "That didn't go through. Try again."
      )
      setResendIn(0)
      setRound((current) => current + 1)
    } finally {
      setBusy(false)
    }
  }

  async function start() {
    setBusy(true)
    try {
      show(await startIdea(id))
    } catch (error) {
      toastApiError(error, "It didn't start. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function signUp() {
    setBusy(true)
    try {
      const { next } = await signUpFromIdea(id)
      router.push(next)
    } catch (error) {
      // The confirmation lapsed: the ordinary sign-in still works.
      if (error instanceof ApiError && error.status === 401) {
        // Back here once signed in, which carries the idea to the dashboard.
        router.push(`/auth?next=${encodeURIComponent(`/ideas/${id}`)}`)
        return
      }
      setBusy(false)
      toastApiError(error, "Sign up didn't go through. Try again.")
    }
  }

  // Signed in already: their own search, or the idea waiting to be run.
  const owned =
    idea?.state === "mine"
      ? idea.search_id
        ? `/dashboard/history/${idea.search_id}`
        : ideaInDashboard(idea.brief)
      : null
  useEffect(() => {
    if (owned) router.replace(owned)
  }, [owned, router])

  if (problem) {
    return (
      <Thread>
        <Ask
          title={
            problem === "missing"
              ? "This chat does not exist"
              : "I couldn’t reach the server"
          }
          text={
            problem === "missing"
              ? "The link may be incomplete. Start again with your idea."
              : "Check your connection and try again."
          }
        >
          {problem === "missing" ? (
            <Button asChild>
              <Link href="/">Start with your idea</Link>
            </Button>
          ) : (
            <Button onClick={() => void load()}>Try again</Button>
          )}
        </Ask>
      </Thread>
    )
  }
  if (!idea || owned) {
    return (
      <SearchFrame>
        <TableSkeleton />
      </SearchFrame>
    )
  }

  if (idea.state === "ready" && idea.search_id) {
    return (
      <VisitorSearch
        // A retry makes a new search, and the chat starts over with it.
        key={idea.search_id}
        searchId={idea.search_id}
        email={idea.email ?? ""}
        filters={filters}
        onSignUp={() => void signUp()}
        onRetry={() => void start()}
      />
    )
  }

  const key = ideaKey(id)
  if (idea.state === "preview" && idea.search_id && key) {
    const keepNames = () =>
      document
        .getElementById("keep-names")
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
    return (
      <VisitorSearch
        key={idea.search_id}
        searchId={idea.search_id}
        email=""
        filters={filters}
        previewKey={key}
        onSignUp={keepNames}
        onRetry={() => void load()}
        gate={
          <div
            id="keep-names"
            className="space-y-4 border bg-primary/5 p-4 sm:p-5"
          >
            <div>
              <p className="font-heading text-2xl font-semibold">
                Keep these names
              </p>
              <p className="text-sm text-muted-foreground">
                {sentTo === null
                  ? "Add your email to save them and open the full reports. No password."
                  : `I sent a code to ${sentTo || "your address"}. Type it to keep them.`}
              </p>
            </div>
            {sentTo === null ? (
              <EmailAsk busy={busy} onSend={(email) => void send(email)} />
            ) : (
              <CodeAsk
                key={round}
                busy={busy}
                error={codeError}
                resendIn={resendIn}
                onCode={(code) => void confirm(code)}
                onResend={() => void send(sentTo || undefined)}
                onChangeEmail={() => {
                  setSentTo(null)
                  setCodeError(null)
                }}
              />
            )}
            {turnstile.widget}
          </div>
        }
      />
    )
  }

  const codeAsk = (
    <CodeAsk
      key={round}
      busy={busy}
      error={codeError}
      resendIn={resendIn}
      onCode={(code) => void confirm(code)}
      onResend={() => void send(sentTo || undefined)}
      onChangeEmail={
        idea.state === "email" || idea.state === "preview"
          ? () => {
              setSentTo(null)
              setCodeError(null)
            }
          : undefined
      }
    />
  )

  return (
    <Thread>
      {idea.brief ? <UserTurn>{idea.brief}</UserTurn> : null}
      {idea.state === "email" || idea.state === "preview" ? (
        sentTo === null ? (
          <Ask
            title="Where should I send your names?"
            text="I’ll email a 6-digit code first, then start straight away."
          >
            <EmailAsk busy={busy} onSend={(email) => void send(email)} />
          </Ask>
        ) : (
          <Ask
            title="Check your email"
            text={`I sent a code to ${sentTo || "your address"}. Type it here and I’ll start.`}
          >
            {codeAsk}
          </Ask>
        )
      ) : null}
      {idea.state === "locked" ? (
        sentTo === null ? (
          <Ask
            title="This chat is private"
            text="I can email a code to the address that started it."
          >
            <Button size="lg" disabled={busy} onClick={() => void send()}>
              {busy ? "Sending…" : "Email me the code"}
            </Button>
          </Ask>
        ) : (
          <Ask
            title="Check your email"
            text="I sent a code to the address that started this chat."
          >
            {codeAsk}
          </Ask>
        )
      ) : null}
      {idea.state === "not_started" ? (
        <Ask
          title="Your email is confirmed"
          text={idea.error ?? "Start whenever you are ready."}
        >
          <Button size="lg" disabled={busy} onClick={() => void start()}>
            {busy ? "Starting…" : "Find my names"}
          </Button>
        </Ask>
      ) : null}
      {idea.state === "used" ? (
        <Ask
          title="You have used your free search"
          text="Sign up free to run this idea too. Your first names are still saved."
        >
          <div className="flex flex-wrap gap-2">
            <Button size="lg" disabled={busy} onClick={() => void signUp()}>
              Sign up in one tap
            </Button>
            {idea.other_id ? (
              <Button size="lg" variant="outline" asChild>
                <Link href={`/ideas/${idea.other_id}`}>See my first names</Link>
              </Button>
            ) : null}
          </div>
        </Ask>
      ) : null}
      {idea.state === "has_account" ? (
        <Ask
          title="You already have an account"
          text="Carry on with this idea in your dashboard."
        >
          <Button size="lg" disabled={busy} onClick={() => void signUp()}>
            Continue to my account
          </Button>
        </Ask>
      ) : null}
      {turnstile.widget}
    </Thread>
  )
}
