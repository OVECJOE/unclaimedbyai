"use client"

// Three plain situations above the plans. Picking one says which plan fits,
// marks it and scrolls to it. The cards themselves stay as they are.
import { useState } from "react"
import { cn } from "@/lib/utils"

const CHOICES = [
  {
    id: "name",
    label: "I'm checking one name",
    target: "plan-free",
    answer:
      "Free covers it. Check any name on the web, in Telegram or in the extension, and come back if you need more.",
  },
  {
    id: "build",
    label: "I'm building something and need to keep watch",
    target: "plan-pro",
    answer:
      "Pro watches your shortlist and tells you the moment a name is taken, with more searches and Idea Court trials each month.",
  },
  {
    id: "idea",
    label: "I want to test an idea or two",
    target: "credit-packs",
    answer:
      "Credits are the fit. A trial costs a few credits, they never expire, and there is no subscription to cancel.",
  },
]

export default function PlanChooser() {
  const [picked, setPicked] = useState<string | null>(null)

  function pick(id: string) {
    const choice = CHOICES.find((one) => one.id === id)
    if (!choice) return
    setPicked(id)
    for (const one of CHOICES) {
      document
        .getElementById(one.target)
        ?.setAttribute("data-picked", String(one.id === id))
    }
    document
      .getElementById(choice.target)
      ?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const choice = CHOICES.find((one) => one.id === picked)
  return (
    <div data-field-avoid className="mx-auto max-w-3xl space-y-4">
      <p className="text-center font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
        Which one are you?
      </p>
      <div
        role="group"
        aria-label="Which one are you?"
        className="grid gap-px border bg-border sm:grid-cols-3"
      >
        {CHOICES.map((one) => (
          <button
            key={one.id}
            type="button"
            aria-pressed={picked === one.id}
            onClick={() => pick(one.id)}
            className={cn(
              "min-h-16 px-4 py-3 text-start font-heading text-lg leading-tight transition-colors",
              picked === one.id
                ? "bg-primary/5 text-primary"
                : "bg-background hover:bg-secondary/40"
            )}
          >
            {one.label}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-12 text-center text-muted-foreground">
        {choice?.answer ?? ""}
      </p>
    </div>
  )
}
