"use client"

import { useActionState, useEffect, useState } from "react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { sendQuote, type QuoteState } from "@/lib/quote"
import { track } from "@/lib/analytics"

const ASK = {
  name: {
    question: "Did this answer your question?",
    quote: "Glad it helped. Would you say so in a sentence?",
    answers: [
      { value: "yes", word: "YES" },
      { value: "partly", word: "PARTLY" },
      { value: "no", word: "NO" },
    ],
    reasons: [
      ["unclear", "Hard to understand"],
      ["wrong", "Something looked wrong"],
      ["missing", "Something was missing"],
    ],
  },
  ideas: {
    question: "Any name here you would use?",
    quote: "Good to hear. What would you tell a friend about it?",
    answers: [
      { value: "yes", word: "YES" },
      { value: "partly", word: "MAYBE" },
      { value: "no", word: "NO" },
    ],
    reasons: [
      ["off_idea", "Did not fit my idea"],
      ["sound", "Did not like how they sound"],
      ["taken", "Too much already taken"],
    ],
  },
} as const

// Only work that has just been done is asked about, not old history.
const RECENT_MS = 60 * 60 * 1000
// Closing it means "not now": stay quiet everywhere for a week.
const QUIET_MS = 7 * 24 * 60 * 60 * 1000
const QUIET_KEY = "uba-feedback-quiet"

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private windows may refuse; it just asks again.
  }
}

/** One tap to say how a check or a set of names went, and an optional
 *  second to say why. The answers are spelled in the site's letter tiles. */
export default function QuickFeedback({
  kind,
  searchId,
  round = 1,
  since,
}: {
  kind: keyof typeof ASK
  searchId: number
  round?: number
  since: string
}) {
  const key = `uba-feedback-${searchId}-${round}`
  const [step, setStep] = useState<"hidden" | "ask" | "why" | "quote" | "done">(
    "hidden"
  )
  const [answer, setAnswer] = useState("")
  const { question, answers, reasons, quote } = ASK[kind]
  const [sent, sendAction, sending] = useActionState<QuoteState, FormData>(
    sendQuote,
    { ok: false, message: "" }
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      const recent = Date.now() - new Date(since).getTime() < RECENT_MS
      const quiet = Date.now() - Number(read(QUIET_KEY)) < QUIET_MS
      if (recent && !quiet && !read(key)) setStep("ask")
    }, 0)
    return () => clearTimeout(timer)
  }, [key, since])

  const send = (value: string) =>
    track("feedback", `${kind}:${value}:${searchId}:${round}`)

  function choose(value: string) {
    write(key, value)
    setAnswer(value)
    send(value)
    // A yes is the moment to ask for a sentence: a quote we can show,
    // only with the permission ticked, read by a person first.
    setStep(value === "yes" ? "quote" : "why")
  }

  if (step === "hidden") return null

  return (
    <section
      aria-label="Quick feedback"
      className="relative space-y-3 border border-primary/40 bg-primary/5 p-4 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
    >
      {step === "quote" && !sent.ok ? (
        <form action={sendAction} className="space-y-3">
          <p className="pr-8 font-heading text-2xl leading-tight">{quote}</p>
          <input type="hidden" name="context" value={`${kind}:${searchId}`} />
          <Textarea
            name="quote"
            required
            minLength={5}
            maxLength={400}
            rows={2}
            aria-label="Your sentence"
            placeholder="In your own words"
          />
          <Input
            name="signature"
            maxLength={120}
            aria-label="Your name and what you do, optional"
            placeholder="Your name and what you do (optional)"
          />
          <div className="flex items-start gap-2">
            <Checkbox
              id={`quote-allowed-${searchId}`}
              name="allowed"
              className="peer mt-0.5"
            />
            <Label htmlFor={`quote-allowed-${searchId}`}>
              You can show this on unclaimedbyai.com with my name.
            </Label>
          </div>
          {sent.message ? (
            <p role="alert" className="text-sm text-destructive">
              {sent.message}
            </p>
          ) : null}
          <div className="flex gap-2 max-sm:flex-col">
            <Button type="submit" disabled={sending} className="max-sm:w-full">
              {sending ? "Sending…" : "Send"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="max-sm:w-full"
              onClick={() => setStep("done")}
            >
              Not now
            </Button>
          </div>
        </form>
      ) : step === "done" || step === "quote" ? (
        <p role="status" className="font-heading text-2xl">
          Thank you. That helps.
        </p>
      ) : (
        <>
          <p className="pr-8 font-heading text-2xl leading-tight">
            {step === "ask" ? question : "What got in the way?"}
          </p>
          <div className="flex flex-wrap gap-2">
            {step === "ask"
              ? answers.map(({ value, word }) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={word.toLowerCase()}
                    onClick={() => choose(value)}
                    className="group flex gap-px p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {[...word].map((letter, index) => (
                      <span
                        key={index}
                        aria-hidden
                        style={{ transitionDelay: `${index * 30}ms` }}
                        className="flex h-9 w-6 items-center justify-center border bg-background font-mono text-sm font-semibold transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:bg-primary group-focus-visible:text-primary-foreground"
                      >
                        {letter}
                      </span>
                    ))}
                  </button>
                ))
              : reasons.map(([value, label]) => (
                  <Button
                    key={value}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      send(`${answer}.${value}`)
                      setStep("done")
                    }}
                  >
                    {label}
                  </Button>
                ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            className="absolute top-2 right-2 mt-0"
            onClick={() => {
              if (step === "ask") write(QUIET_KEY, String(Date.now()))
              setStep("hidden")
            }}
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </Button>
        </>
      )}
    </section>
  )
}
