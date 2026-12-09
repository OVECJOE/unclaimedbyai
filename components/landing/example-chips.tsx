"use client"

import { fillPrompter, type PrompterMode } from "@/components/app/prompter"
import { cn } from "@/lib/utils"

const EXAMPLES: { label: string; value: string; mode: PrompterMode }[] = [
  { label: "Casefolio", value: "Casefolio", mode: "name" },
  { label: "Proofpage", value: "Proofpage", mode: "name" },
  {
    label: "Case studies for freelancers",
    value:
      "A tool that turns a freelancer's finished project into a one-page case study",
    mode: "idea",
  },
  {
    label: "Pet vaccination reminders",
    value: "Texts pet owners a week before a vaccination or licence is due",
    mode: "idea",
  },
]

/**
 * One-tap starting points under the hero prompter. A visitor who came
 * to look can try the product without thinking of a name first: a tap
 * fills the box in the right mode, and the submit is still theirs.
 */
export default function ExampleChips({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-2xl flex-wrap items-center gap-2 text-xs sm:justify-center",
        className
      )}
    >
      <span className="font-mono tracking-[0.12em] text-muted-foreground uppercase">
        Try
      </span>
      {EXAMPLES.map((example) => (
        <button
          key={example.label}
          type="button"
          onClick={() =>
            fillPrompter({ value: example.value, mode: example.mode })
          }
          className="inline-flex min-h-8 items-center gap-1.5 border border-border bg-background px-2.5 py-1 transition-colors hover:border-primary/50 hover:text-primary"
        >
          <span
            aria-hidden
            className="font-mono text-[0.625rem] text-muted-foreground uppercase"
          >
            {example.mode === "name" ? "name" : "idea"}
          </span>
          {example.label}
        </button>
      ))}
    </div>
  )
}
