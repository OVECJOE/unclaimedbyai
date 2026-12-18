"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { IdeaSkeleton, KeepPanel } from "@/components/ideas/idea-results"
import IdeaSearch from "@/components/ideas/idea-search"
import { useTurnstile } from "@/components/public/turnstile"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { cn } from "@/lib/utils"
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

/** A step before the names, in the layout the names arrive in: what to
 *  do on the left, the idea itself beside it. */
function Stage({
  line,
  title,
  text,
  brief,
  children,
}: {
  line: string
  title: string
  text: string
  brief?: string | null
  children?: React.ReactNode
}) {
  return (
    <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24">
      <div
        className={cn(
          "mx-auto grid min-h-[calc(100svh-16rem)] max-w-7xl items-center gap-12 lg:gap-16",
          brief && "lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]"
        )}
      >
        <div className="row-in max-w-2xl space-y-8">
          <div className="space-y-5">
            <p className="text-sm" role="status">
              {line}
            </p>
            <h1 className="font-heading text-6xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
              {title}
            </h1>
            <p className="max-w-xl text-xl text-pretty text-muted-foreground">
              {text}
            </p>
          </div>
          {children}
        </div>
        {brief ? (
          <figure className="row-in border bg-card shadow-2xl shadow-primary/20 [animation-delay:120ms]">
            <blockquote className="p-8 font-heading text-3xl leading-snug text-pretty sm:p-10">
              {brief}
            </blockquote>
            <figcaption className="border-t px-8 py-4 text-sm sm:px-10">
              Your idea. Names come back with a free .com, the best already
              drawn as brands.
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

/** The dashboard with this idea already typed in its box. */
function ideaInDashboard(brief: string | null | undefined): string {
  return brief
    ? `/dashboard?mode=idea&brief=${encodeURIComponent(brief)}`
    : "/dashboard"
}

export default function IdeaChat({ id }: { id: string }) {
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
      <Stage
        line={problem === "missing" ? "Not found" : "Offline"}
        title={
          problem === "missing"
            ? "This link leads nowhere."
            : "The server did not answer."
        }
        text={
          problem === "missing"
            ? "It may be incomplete. Start again with your idea; it takes a minute."
            : "Your names are saved. Check your connection and try again."
        }
      >
        {problem === "missing" ? (
          <Button asChild size="lg" className="max-sm:w-full">
            <Link href="/">Start with your idea</Link>
          </Button>
        ) : (
          <Button
            size="lg"
            className="max-sm:w-full"
            onClick={() => void load()}
          >
            Try again
          </Button>
        )}
      </Stage>
    )
  }
  if (!idea || owned) return <IdeaSkeleton />

  if (idea.state === "ready" && idea.search_id) {
    return (
      <IdeaSearch
        // A retry makes a new search, and the page starts over with it.
        key={idea.search_id}
        searchId={idea.search_id}
        onSignUp={() => void signUp()}
        onRetry={() => void start()}
        keep={
          <KeepPanel
            title={
              idea.email ? `Saved to ${idea.email}` : "Your names are saved"
            }
            text="Sign up in one tap to keep them for good, watch the ones you like and ask AI chatbots about each."
          >
            <Button
              size="lg"
              className="max-sm:w-full"
              disabled={busy}
              onClick={() => void signUp()}
            >
              {busy ? "One moment…" : "Sign up in one tap"}
            </Button>
          </KeepPanel>
        }
      />
    )
  }

  const key = ideaKey(id)
  if (idea.state === "preview" && idea.search_id && key) {
    const keepNames = () =>
      document
        .getElementById("keep")
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
    return (
      <IdeaSearch
        key={idea.search_id}
        searchId={idea.search_id}
        previewKey={key}
        onSignUp={keepNames}
        onRetry={() => void load()}
        keep={
          <KeepPanel
            title={sentTo === null ? "Keep these names" : "Check your email"}
            text={
              sentTo === null
                ? "They live in this browser for now. Add your email and the link to this page comes to you. No password."
                : `I sent a code to ${sentTo || "your address"}. Type it and the names are yours.`
            }
          >
            {sentTo === null ? (
              <EmailAsk
                plain
                busy={busy}
                note="Free. We only use it to send you this page."
                onSend={(email) => void send(email)}
              />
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
          </KeepPanel>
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

  const sent = sentTo !== null
  const to = sentTo || "your address"
  const step =
    idea.state === "email" || idea.state === "preview"
      ? sent
        ? {
            line: "One step left",
            title: "Check your email.",
            text: `I sent a 6-digit code to ${to}. Type it and the names start straight away.`,
            control: codeAsk,
          }
        : {
            line: "One step first",
            title:
              idea.state === "preview"
                ? "Open these names here."
                : "Where should the names go?",
            text:
              idea.state === "preview"
                ? "They were made in another browser. Confirm your email and they open here, and stay yours."
                : "The names start once your email is confirmed: a 6-digit code, no password.",
            control: (
              <EmailAsk
                plain
                busy={busy}
                note="Free. We email you this page, and when your names are ready."
                onSend={(email) => void send(email)}
              />
            ),
          }
      : idea.state === "locked"
        ? sent
          ? {
              line: "Private",
              title: "Check your email.",
              text: "I sent a code to the address that started this. Type it to open the names here.",
              control: codeAsk,
            }
          : {
              line: "Private",
              title: "These names are someone's own.",
              text: "If they are yours, a code goes to the address that started them, and they open on this device too.",
              control: (
                <Button
                  size="lg"
                  className="max-sm:w-full"
                  disabled={busy}
                  onClick={() => void send()}
                >
                  {busy ? "Sending…" : "Email me the code"}
                </Button>
              ),
            }
        : idea.state === "not_started"
          ? {
              line: "Email confirmed",
              title: "Ready when you are.",
              text: idea.error ?? "The names take about a minute.",
              control: (
                <Button
                  size="lg"
                  className="max-sm:w-full"
                  disabled={busy}
                  onClick={() => void start()}
                >
                  {busy ? "Starting…" : "Find my names"}
                </Button>
              ),
            }
          : idea.state === "used"
            ? {
                line: "Free search used",
                title: "This idea needs a free account.",
                text: "Your first search is still saved. Sign up in one tap with the email you confirmed and this idea runs too.",
                control: (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      size="lg"
                      className="max-sm:w-full"
                      disabled={busy}
                      onClick={() => void signUp()}
                    >
                      {busy ? "One moment…" : "Sign up in one tap"}
                    </Button>
                    {idea.other_id ? (
                      <Button
                        size="lg"
                        variant="outline"
                        className="max-sm:w-full"
                        asChild
                      >
                        <Link href={`/ideas/${idea.other_id}`}>
                          See my first names
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                ),
              }
            : {
                line: "Welcome back",
                title: "You already have an account.",
                text: "This idea carries on in your dashboard, with everything else you named.",
                control: (
                  <Button
                    size="lg"
                    className="max-sm:w-full"
                    disabled={busy}
                    onClick={() => void signUp()}
                  >
                    {busy ? "One moment…" : "Continue to my account"}
                  </Button>
                ),
              }

  return (
    <Stage
      line={step.line}
      title={step.title}
      text={step.text}
      brief={idea.brief}
    >
      {step.control}
      {turnstile.widget}
    </Stage>
  )
}
