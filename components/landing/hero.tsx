"use client"

import { useState } from "react"
import type { PrompterMode } from "@/components/app/prompter"
import PrompterCta from "@/components/public/prompter-cta"
import {
  choosePrompterTrack,
  type PrompterTrack,
} from "@/components/app/prompter"
import { cn } from "@/lib/utils"
import ExampleChips from "@/components/landing/example-chips"
import LetterField from "@/components/fields/letter-field"

const COPY: Record<
  PrompterMode,
  { question: string; answer: string; body: string }
> = {
  idea: {
    question: "Got an idea?",
    answer: "Let\u2019s name it.",
    body: "Tell us what you\u2019re making, in your own words. We dream up names for it, then show you which web addresses and usernames are still free.",
  },
  name: {
    question: "Got a name?",
    answer: "See who has it.",
    body: "Type it in. We look for its web address, usernames and apps, and ask chatbots what they think it means.",
  },
}

const COURT_COPY = {
  question: "Got an idea?",
  answer: "Put it on trial.",
  body: "The court asks the market and the chatbots who has already built it, then a prosecutor drills you on the record until a judge pronounces. The hearing is free.",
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
 * The landing hero: the promise and the box, over a field of letters
 * that hides real names and answers the cursor (see LetterField). The
 * box is the only thing to do here; the field makes you want to.
 */
export default function Hero({
  names,
}: {
  /** Names to hide in the field, from recent real checks. */
  names: string[]
}) {
  const [mode, setMode] = useState<PrompterMode>("idea")
  const [court, setCourt] = useState(false)
  const copy = court ? COURT_COPY : COPY[mode]
  const track: PrompterTrack = court ? "court" : mode

  return (
    <section className="relative isolate overflow-hidden border-b">
      <LetterField names={names} />

      <div className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:pt-24 md:pb-28">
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
    </section>
  )
}
