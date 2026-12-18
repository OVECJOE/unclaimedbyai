"use client"

import { useEffect, useRef, useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpIcon } from "@hugeicons/core-free-icons"
import useTypewriter from "@/hooks/typewriter"
import { track } from "@/lib/analytics"
import { playSound } from "@/lib/sound/engine"
import { GLASS } from "@/lib/glass"
import { cn } from "@/lib/utils"

const EXAMPLES = [
  "A tool that turns a freelancer's finished project into a one-page case study",
  "Texts pet owners a week before a vaccination or licence is due",
  "Invoice reminders that chase late clients politely so freelancers don't have to",
  "Meal plans built from what is already in your fridge and on sale nearby",
  "A shared calendar for families split across two households",
  "Maintenance schedules for landlords who manage a few rental flats",
  "A booking page for independent music teachers, with lesson reminders",
  "Used climbing gear, inspected and resold by local gyms",
]

export type PrompterMode = "idea" | "name"

export const PROMPTER_NAME_MODE_EVENT = "prompter:name-mode"

/** Fills the prompter from elsewhere on the page (example chips, the
 *  landing's specimen), switching mode and focusing the field. */
export const PROMPTER_FILL_EVENT = "prompter:fill"

export type PrompterFillDetail = {
  value: string
  mode: PrompterMode
  /** Send it at once, as if the visitor pressed the box's own button. */
  submit?: boolean
}

export function fillPrompter(detail: PrompterFillDetail) {
  window.dispatchEvent(new CustomEvent(PROMPTER_FILL_EVENT, { detail }))
}

export type PrompterTrack = "name" | "idea" | "court"

/** The landing's three tabs choose the prompter's track from outside. */
export const PROMPTER_TRACK_EVENT = "prompter:track"

export function choosePrompterTrack(track: PrompterTrack) {
  window.dispatchEvent(new CustomEvent(PROMPTER_TRACK_EVENT, { detail: track }))
}

const COURT_HINT = "This paragraph becomes the brief the court hears."

const MODES: { value: PrompterMode; label: string; hint: string }[] = [
  {
    value: "idea",
    label: "Idea",
    hint: "Turn a rough idea into a set of name candidates.",
  },
  {
    value: "name",
    label: "Name",
    hint: "Check one exact name across domains, handles and apps.",
  },
]

function ModePill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      aria-pressed={active}
      onClick={onClick}
      className={cn({
        "bg-primary text-primary-foreground hover:text-primary": active,
        "bg-background/80 text-foreground hover:border-primary/50 hover:text-primary":
          !active,
      })}
    >
      {label}
    </Button>
  )
}

/**
 * The prompter: one box, two intentions. Idea runs the brief through
 * the naming pipeline and promises names. Name checks one exact name.
 * The mode pills sit inside the box so the choice is part of the
 * typing, not a setting above it.
 */
export default function Prompter({
  onSubmit,
  pending = false,
  defaultValue = "",
  defaultMode = "idea",
  autoFocus = false,
  onModeChange,
  onCourtChange,
  bare = false,
}: {
  onSubmit?: (value: string, mode: PrompterMode, court: boolean) => void
  pending?: boolean
  defaultValue?: string
  /** Which tab opens first, set by the extension through the URL. */
  defaultMode?: PrompterMode
  autoFocus?: boolean
  /** Lets the surrounding copy follow the selected mode. */
  onModeChange?: (mode: PrompterMode) => void
  /** Lets the surrounding copy follow the court switch. */
  onCourtChange?: (court: boolean) => void
  /** The page chooses the track elsewhere: hide the pills and the switch. */
  bare?: boolean
}) {
  const [value, setValue] = useState(defaultValue)
  const [mode, setMode] = useState<PrompterMode>(defaultMode)
  // The court switch belongs to the idea mode alone: turning it on asks
  // the court about the brief instead of the naming studios.
  const [court, setCourt] = useState(false)
  const modeRef = useRef(mode)
  const courtRef = useRef(onCourtChange)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const sendRef = useRef<(value: string, mode: PrompterMode) => void>(() => {})
  useEffect(() => {
    modeRef.current = mode
    courtRef.current = onCourtChange
    // A fill that asks to send goes the way the box's own button does.
    sendRef.current = (text, as) => {
      if (pending) return
      playSound("launch", `${as}:${text}`)
      track("prompter_submit", as)
      onSubmit?.(text, as, false)
    }
  })
  const ghostText = useTypewriter(
    EXAMPLES,
    mode !== "name" && value.length === 0
  )

  // An effect, so every route to a mode is reported: the pills, an
  // example chip, a header button or a deep link.
  useEffect(() => {
    onModeChange?.(mode)
  }, [mode, onModeChange])

  useEffect(() => {
    function onNameMode() {
      setMode("name")
      const field = document.getElementById("prompt")
      if (field instanceof HTMLTextAreaElement) {
        field.focus({ preventScroll: true })
      }
    }
    function onFill(event: Event) {
      const detail = (event as CustomEvent<PrompterFillDetail>).detail
      if (!detail) return
      setMode(detail.mode)
      // A name is checked, never tried in court: filling one leaves the
      // court track, or the box would offer to put a name on trial.
      if (detail.mode === "name") {
        setCourt(false)
        courtRef.current?.(false)
      }
      const text = detail.value.slice(0, detail.mode === "name" ? 60 : 400)
      setValue(text)
      // The home page holds two boxes; only the first, the one scrolled
      // to, sends, or the idea would go twice.
      const first = document.getElementById("prompt") === fieldRef.current
      if (detail.submit && first) {
        // Sent for naming, never to the court.
        setCourt(false)
        courtRef.current?.(false)
        sendRef.current(text, detail.mode)
      }
      const field = document.getElementById("prompt")
      if (field instanceof HTMLTextAreaElement) {
        field.focus({ preventScroll: true })
        field.scrollIntoView({ block: "center", behavior: "smooth" })
      }
    }
    function onTrack(event: Event) {
      const track = (event as CustomEvent<PrompterTrack>).detail
      const next: PrompterMode = track === "name" ? "name" : "idea"
      if (next !== modeRef.current) setValue("")
      setMode(next)
      setCourt(track === "court")
      courtRef.current?.(track === "court")
      const field = document.getElementById("prompt")
      if (field instanceof HTMLTextAreaElement) {
        field.focus({ preventScroll: true })
      }
    }
    window.addEventListener(PROMPTER_TRACK_EVENT, onTrack)
    window.addEventListener(PROMPTER_NAME_MODE_EVENT, onNameMode)
    window.addEventListener(PROMPTER_FILL_EVENT, onFill)
    return () => {
      window.removeEventListener(PROMPTER_TRACK_EVENT, onTrack)
      window.removeEventListener(PROMPTER_NAME_MODE_EVENT, onNameMode)
      window.removeEventListener(PROMPTER_FILL_EVENT, onFill)
    }
  }, [])

  function submit() {
    if (pending) return
    // An empty box never greys the button out: a faded main button reads
    // as broken. Pressing it shows what to type instead: the example being
    // typed in the box, ready to send, or the cursor in the name field.
    if (!value.trim()) {
      const example =
        mode !== "name" && ghostText.trim()
          ? EXAMPLES.find((one) => one.startsWith(ghostText.trim()))
          : undefined
      if (example) setValue(example)
      fieldRef.current?.focus()
      return
    }
    // The launch chord is seeded by the brief itself: every idea
    // sounds like the idea it was born from, and never twice the same.
    playSound("launch", `${mode}:${value.trim()}`)
    track("prompter_submit", court ? "court" : mode)
    onSubmit?.(value.trim(), mode, court)
  }

  function switchMode(next: PrompterMode) {
    if (next === mode) return
    setMode(next)
    setValue("")
    if (court) {
      setCourt(false)
      onCourtChange?.(false)
    }
  }

  function switchCourt(next: boolean) {
    setCourt(next)
    onCourtChange?.(next)
  }

  const counter =
    mode === "name"
      ? value.length >= 40
        ? `${value.length}/60`
        : null
      : value.length >= 360
        ? `${value.length}/400`
        : null

  return (
    <form
      data-tour="prompter"
      className="mx-auto max-w-prose space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div
        className={cn(
          GLASS,
          "p-3 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15"
        )}
      >
        <div
          role="group"
          aria-label="What do you want to do"
          className={cn(
            "mb-2 flex flex-wrap items-center gap-1.5",
            bare && "hidden"
          )}
        >
          {MODES.map((option) => (
            <ModePill
              key={option.value}
              label={option.label}
              active={mode === option.value}
              onClick={() => switchMode(option.value)}
            />
          ))}
          {mode === "idea" ? (
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm">
              <span>Take it to court</span>
              <Switch checked={court} onCheckedChange={switchCourt} />
            </label>
          ) : null}
        </div>
        <p className="mb-2 text-start text-xs text-muted-foreground">
          {court
            ? COURT_HINT
            : MODES.find((option) => option.value === mode)?.hint}
        </p>
        <Textarea
          id="prompt"
          ref={fieldRef}
          autoFocus={autoFocus}
          name="prompt"
          data-sound-keys
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault()
              submit()
            }
          }}
          maxLength={mode === "name" ? 60 : 400}
          aria-label={
            mode === "name"
              ? "The exact name to check"
              : "Describe what you're building"
          }
          aria-describedby="prompt-limit"
          placeholder={
            mode === "name"
              ? "e.g. Casefolio"
              : value.length === 0
                ? ghostText
                : undefined
          }
          className="min-h-16 resize-none border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          {/* On a phone this only takes room when it has a count to show,
              so the button beside it can fill the row. */}
          <span
            className={cn(
              "flex items-center gap-2 text-xs text-muted-foreground",
              !counter && "max-sm:hidden"
            )}
          >
            <span id="prompt-limit" className="tabular-nums">
              {counter}
            </span>
            <span className="hidden items-center gap-1 sm:flex">
              <kbd className="border bg-muted px-1 font-mono text-[10px]">
                Ctrl
              </kbd>
              <span>+</span>
              <kbd className="border bg-muted px-1 font-mono text-[10px]">
                Enter
              </kbd>
            </span>
          </span>
          <Button
            type="submit"
            disabled={pending}
            data-sound="none"
            className="min-w-0 gap-2 max-sm:flex-1"
          >
            {court
              ? pending
                ? "Opening the court…"
                : "Open the court"
              : mode === "name"
                ? pending
                  ? "Checking…"
                  : "Check this name"
                : pending
                  ? "Starting…"
                  : "Generate names"}
            <HugeiconsIcon icon={ArrowUpIcon} className="size-4" />
          </Button>
        </div>
      </div>
    </form>
  )
}
