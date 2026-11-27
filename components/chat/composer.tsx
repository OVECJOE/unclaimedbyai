"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { GLASS } from "@/lib/glass"
import { cn } from "@/lib/utils"

const LIMIT = 400

/** Ready-made asks. The one about word parts comes from what the market
 *  study found overused. */
export function quickChanges(crowded: string[] = [], idea = "") {
  const words = new Set(idea.toLowerCase().split(/[^\p{L}\p{N}]+/u))
  // A word the idea itself uses is what it is about, not clutter.
  const part = crowded.find(
    (item) => item.length <= 14 && !words.has(item.toLowerCase())
  )
  return [
    "Shorter",
    "Easier to spell",
    ...(part ? [`Avoid “${part}”`] : []),
    "Sounds local",
  ]
}

/** The prompter's second form: the same box, with quick changes where
 *  the Idea and Name pills sit. */
export default function FollowUpComposer({
  changes,
  draft,
  onDraft,
  hint,
  disabled,
  running,
  busy,
  onSubmit,
  onStop,
}: {
  changes: string[]
  draft: string
  onDraft: (value: string) => void
  hint: React.ReactNode
  disabled: boolean
  running: boolean
  busy: boolean
  /** Resolves true once the round has started. */
  onSubmit: (request: string) => Promise<boolean>
  onStop: () => void
}) {
  const [picked, setPicked] = useState<string[]>([])
  const empty = !draft.trim() && picked.length === 0
  const closed = running || disabled
  const [open, setOpen] = useState(false)
  // On a phone the full box would cover much of the conversation.
  const folded = !open && !closed && !draft && picked.length === 0

  async function submit() {
    if (empty || closed || busy) return
    const request = [...picked, draft.trim()]
      .filter(Boolean)
      .join(". ")
      .slice(0, LIMIT)
    if (await onSubmit(request)) {
      setPicked([])
      onDraft("")
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div
        className={cn(
          GLASS,
          // The conversation scrolls underneath, so this one is frosted
          // harder than the prompter to keep its words legible.
          "bg-background/70 backdrop-blur-xl dark:bg-secondary/70",
          "p-3 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15"
        )}
      >
        {folded ? (
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-between sm:hidden"
            onClick={() => setOpen(true)}
          >
            Ask for another round
            <HugeiconsIcon icon={ArrowUpIcon} className="size-4" />
          </Button>
        ) : closed ? null : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mb-1 ml-auto flex sm:hidden"
            onClick={() => {
              setOpen(false)
              setPicked([])
              onDraft("")
            }}
          >
            Close
          </Button>
        )}
        <div
          role="group"
          aria-label="Quick changes"
          className={cn(
            "mb-2 flex gap-1.5 overflow-x-auto",
            (folded || running) && "max-sm:hidden"
          )}
        >
          {changes.map((change) => {
            const active = picked.includes(change)
            return (
              <Button
                key={change}
                type="button"
                size="sm"
                variant="secondary"
                aria-pressed={active}
                disabled={closed}
                onClick={() =>
                  setPicked((current) =>
                    active
                      ? current.filter((item) => item !== change)
                      : [...current, change]
                  )
                }
                className={cn(
                  active
                    ? "bg-primary text-primary-foreground hover:text-primary"
                    : "bg-background/80 text-foreground hover:border-primary/50 hover:text-primary"
                )}
              >
                {change}
              </Button>
            )
          })}
        </div>
        <p
          className={cn(
            "mb-2 text-xs text-muted-foreground",
            folded && "max-sm:hidden"
          )}
        >
          {hint}
        </p>
        <Textarea
          rows={1}
          value={draft}
          disabled={closed}
          maxLength={LIMIT}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault()
              void submit()
            }
          }}
          aria-label="What should change?"
          placeholder={
            running
              ? "You can ask for changes when this finishes"
              : "What should change? e.g. warmer, or more playful"
          }
          className={cn(
            "max-h-32 min-h-11 resize-none border-0 bg-transparent p-0 py-2 shadow-none focus-visible:ring-0",
            (folded || running) && "max-sm:hidden"
          )}
        />
        <div
          className={cn(
            "mt-2 flex items-center justify-between gap-3",
            folded && "max-sm:hidden"
          )}
        >
          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
            <kbd className="border bg-muted px-1 font-mono text-[10px]">
              Ctrl
            </kbd>
            <span>+</span>
            <kbd className="border bg-muted px-1 font-mono text-[10px]">
              Enter
            </kbd>
          </span>
          {running ? (
            <Button
              type="button"
              variant="outline"
              className="ml-auto"
              disabled={busy}
              onClick={onStop}
            >
              {busy ? "Stopping…" : "Stop here"}
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={empty || disabled || busy}
              className="ml-auto gap-2"
            >
              {busy ? "Starting…" : "New round"}
              <HugeiconsIcon icon={ArrowUpIcon} className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </form>
  )
}
