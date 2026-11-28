"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import LetterField from "@/components/fields/letter-field"
import { Button } from "@/components/ui/button"
import { saveOnboarding } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { GLASS } from "@/lib/glass"
import { cn } from "@/lib/utils"

const SOURCES = [
  "Google",
  "A chatbot",
  "A friend",
  "X",
  "LinkedIn",
  "TikTok",
  "Somewhere else",
]
const USES = [
  "Name a new business",
  "Name a product",
  "Check a name I have",
  "Name things for clients",
  "Watch my name",
]

function Choices({
  legend,
  options,
  picked,
  onPick,
}: {
  legend: string
  options: string[]
  picked: string[]
  onPick: (value: string) => void
}) {
  return (
    <fieldset className="space-y-2 sm:space-y-3" data-field-avoid>
      <legend className="font-heading text-xl font-semibold sm:text-2xl">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = picked.includes(option)
          return (
            <Button
              key={option}
              type="button"
              variant="secondary"
              aria-pressed={on}
              onClick={() => onPick(option)}
              className={cn(
                "h-9 border px-3 sm:h-11 sm:px-4",
                on
                  ? "border-primary bg-primary text-primary-foreground hover:text-primary"
                  : "border-border bg-background text-foreground hover:border-primary/50 hover:text-primary"
              )}
            >
              {option}
            </Button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** One screen: the name is typed straight into the headline and turns up,
 *  claimed, in the field of names behind it. */
export default function WelcomeForm({
  suggested = "",
  next,
}: {
  suggested?: string
  /** Where the person was heading before this screen. */
  next: string
}) {
  const router = useRouter()
  const [name, setName] = useState(suggested)
  const [source, setSource] = useState<string[]>([])
  const [uses, setUses] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const ready = Boolean(name.trim() && source.length && uses.length)

  async function submit() {
    if (!ready || saving) return
    setSaving(true)
    try {
      await saveOnboarding({
        display_name: name.trim(),
        heard_from: source[0],
        uses,
      })
      router.replace(next)
      router.refresh()
    } catch (error) {
      setSaving(false)
      toastApiError(error, "That didn't save. Try again.")
    }
  }

  return (
    <section className="relative isolate flex min-h-svh items-center overflow-hidden py-6 sm:py-10">
      <LetterField mode="check" quiet fade="both" />
      <form
        className="mx-auto w-full max-w-7xl space-y-5 px-4 sm:space-y-8"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <div
          data-field-avoid
          className={cn(GLASS, "px-4 py-3 focus-within:border-primary sm:py-6")}
        >
          <label
            htmlFor="display-name"
            className="text-xs font-semibold tracking-widest text-primary uppercase"
          >
            Claim your name
          </label>
          <input
            id="display-name"
            value={name}
            maxLength={40}
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Type it here"
            className="w-full bg-transparent font-heading text-5xl font-semibold text-primary outline-none placeholder:text-muted-foreground/60 sm:text-7xl dark:text-foreground"
          />
        </div>
        <Choices
          legend="How did you find us?"
          options={SOURCES}
          picked={source}
          onPick={(value) => setSource([value])}
        />
        <Choices
          legend="What are you here to do?"
          options={USES}
          picked={uses}
          onPick={(value) =>
            setUses((current) =>
              current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value]
            )
          }
        />
        <Button
          type="submit"
          data-field-avoid
          size="lg"
          disabled={!ready || saving}
          className="w-full gap-2 sm:w-auto sm:min-w-72"
        >
          {saving ? "Opening…" : "Open my dashboard"}
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Button>
      </form>
    </section>
  )
}
