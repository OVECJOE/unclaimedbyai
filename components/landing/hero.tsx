"use client"

import { useState, type ReactNode } from "react"
import type { PrompterMode } from "@/components/app/prompter"
import PrompterCta from "@/components/public/prompter-cta"
import {
  choosePrompterTrack,
  type PrompterTrack,
} from "@/components/app/prompter"
import { cn } from "@/lib/utils"
import ExampleChips from "@/components/landing/example-chips"

const COPY: Record<
  PrompterMode,
  { question: string; answer: string; body: string }
> = {
  idea: {
    question: "Find a business name",
    answer: "that is actually free.",
    body: "Free .com, free usernames, and an original logo for each name.",
  },
  name: {
    question: "Got a name?",
    answer: "See who has it.",
    body: "Type it in. We check its .com, usernames and apps, and what chatbots say.",
  },
}

const COURT_COPY = {
  question: "Got an idea?",
  answer: "Put it on trial.",
  body: "See who already builds it, then face the prosecutor. The hearing is free.",
}

const TRACKS: { id: PrompterTrack; label: string; promise: string }[] = [
  { id: "name", label: "Got a name?", promise: "See who has it." },
  { id: "idea", label: "Got an idea?", promise: "Let\u2019s name it." },
  { id: "court", label: "Doubt it?", promise: "Put it on trial." },
]

/** Three doors in: the same box, a different promise. */
function Tracks({ track }: { track: PrompterTrack }) {
  return (
    <div
      role="tablist"
      aria-label="What do you need?"
      className="grid grid-cols-3 gap-px border bg-border"
    >
      {TRACKS.map((one) => {
        const active = track === one.id
        return (
          <button
            key={one.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => choosePrompterTrack(one.id)}
            className={cn(
              "relative space-y-0.5 px-2 py-3 text-center transition-colors sm:px-4",
              active ? "bg-card" : "bg-background hover:bg-secondary/40"
            )}
          >
            {active ? (
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-1 bg-primary"
              />
            ) : null}
            <span
              className={cn(
                "block font-mono text-[0.625rem] font-semibold tracking-[0.14em] uppercase sm:text-[0.6875rem]",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {one.label}
            </span>
            <span className="block font-heading text-base leading-tight sm:text-xl">
              {one.promise}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * The landing hero: the promise and the box, then a row of real logos so
 * the result is on screen before anyone types.
 */
export default function Hero({ logos }: { logos: ReactNode }) {
  const [mode, setMode] = useState<PrompterMode>("idea")
  const [court, setCourt] = useState(false)
  const copy = court ? COURT_COPY : COPY[mode]
  const track: PrompterTrack = court ? "court" : mode

  return (
    <section className="relative isolate overflow-hidden border-b">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:pt-24 md:pb-16">
        {/* Both wordings are two short lines, and the floor on each
            height keeps the box still when the mode changes. */}
        <div className="space-y-6 sm:text-center">
          <h1
            data-field-avoid
            className="font-heading text-5xl leading-[1.02] text-balance md:text-6xl lg:text-7xl"
          >
            {/* The slogan alone names no entity; the screen-reader
                prefix gives the heading the brand and category that
                crawlers and assistive tech both key on. */}
            <span className="sr-only">UnclaimedbyAI, the name checker: </span>
            {copy.question}{" "}
            <span className="block text-primary">{copy.answer}</span>
          </h1>

          <p
            data-field-avoid
            className="min-h-28 max-w-2xl text-lg text-pretty text-muted-foreground sm:mx-auto sm:min-h-14"
          >
            {copy.body}
          </p>
        </div>

        <div className="mt-10 space-y-5">
          <div data-field-avoid className="mx-auto max-w-prose space-y-3">
            <Tracks track={track} />
            <PrompterCta
              defaultMode="idea"
              onModeChange={setMode}
              onCourtChange={setCourt}
              bare
            />
          </div>
          <div data-field-avoid className="mx-auto w-fit max-w-2xl">
            <ExampleChips />
          </div>
          <p
            data-field-avoid
            className="mx-auto flex w-fit flex-wrap items-center justify-center gap-x-5 text-sm text-muted-foreground"
          >
            <a
              href="#extension"
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-primary"
            >
              Also in your browser
            </a>
            <a
              href="#telegram"
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-primary"
            >
              Also on Telegram
            </a>
          </p>
        </div>
      </div>
      <div className="pb-16 md:pb-24">{logos}</div>
    </section>
  )
}
