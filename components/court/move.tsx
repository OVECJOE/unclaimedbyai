"use client"

// "Your move": the one thing the court needs from the defendant right now.
// Each card says what is happening in a sentence and gives one main button.
import { PauseIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useContext, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CourtCase, Speaking } from "@/lib/court"
import { cn } from "@/lib/utils"
import { COUNT_TITLES, VERDICT_WORDS } from "./labels"
import RivalList, { rivalsOf } from "./rivals"
import { Staged } from "./room/staged"
import Spoken from "./spoken"

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

/** A bar that moves while the court works, so a wait never looks frozen. */
function Working() {
  return (
    <span aria-hidden className="block h-1 w-full overflow-hidden bg-border">
      <span className="block h-full w-1/3 animate-pulse bg-primary" />
    </span>
  )
}

/** The reply box for a question or an order. The words stay in the box
 *  until the court has taken them, so a failed send loses nothing. */
export function ReplyCard({
  eyebrow,
  question,
  placeholder,
  submit,
  busyText,
  busy,
  onSend,
  onAdjourn,
  onRest,
  extra,
  allowEmpty = false,
}: {
  eyebrow: string
  question: string
  placeholder: string
  submit: string
  busyText: string
  busy: string | null
  onSend: (text: string) => Promise<boolean>
  onAdjourn?: () => void
  /** Give up the floor on this count. */
  onRest?: () => void
  /** Room under the box, for files. */
  extra?: React.ReactNode
  /** Files alone are enough to send. */
  allowEmpty?: boolean
}) {
  const [text, setText] = useState("")
  const box = useRef<HTMLTextAreaElement>(null)
  const card = useRef<HTMLFormElement>(null)
  const staged = useContext(Staged)

  // A new question is the new thing to do: bring it into view and focus it.
  useEffect(() => {
    if (staged) return
    // On a phone the question goes to the top of the screen; the keyboard
    // stays down until the person taps the box.
    const phone = !window.matchMedia("(min-width: 768px)").matches
    card.current?.scrollIntoView({
      behavior: "smooth",
      block: phone ? "start" : "nearest",
    })
    if (!phone) box.current?.focus({ preventScroll: true })
  }, [question, staged])

  async function send() {
    if (busy !== null || (text.trim().length === 0 && !allowEmpty)) return
    if (await onSend(text)) setText("")
  }

  return (
    <form
      ref={card}
      onSubmit={(e) => {
        e.preventDefault()
        void send()
      }}
      className="flex scroll-mt-20 flex-col gap-4 border-2 border-primary bg-card p-4 sm:p-6"
    >
      <p className={EYEBROW}>{eyebrow}</p>
      <Spoken
        text={question}
        className="font-heading text-xl leading-snug text-balance sm:text-3xl"
      />
      <div className="space-y-1">
        <Textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              void send()
            }
          }}
          rows={3}
          maxLength={2000}
          disabled={busy !== null}
          aria-label={eyebrow}
          placeholder={placeholder}
        />
        <p className="text-right text-xs text-muted-foreground">
          {text.length} of 2000
          <span className="hidden pointer-fine:inline">
            . Ctrl or Cmd + Enter sends.
          </span>
        </p>
      </div>
      {extra}
      {busy ? (
        <div className="space-y-2" role="status">
          <Working />
          <p className="text-sm text-muted-foreground">{busyText}</p>
        </div>
      ) : (
        // One row on every screen: the answer takes the room, and the two
        // ways out sit beside it.
        <div
          className={cn(
            "flex items-center gap-2",
            // In the courtroom the box scrolls; the actions stay in reach.
            staged &&
              "sticky bottom-0 z-10 -mx-4 -mb-4 border-t bg-card px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6"
          )}
        >
          <Button
            type="submit"
            size="lg"
            className="min-w-0 flex-1 max-sm:h-12 sm:flex-none"
            disabled={text.trim().length === 0 && !allowEmpty}
          >
            {submit}
          </Button>
          {onRest ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="max-sm:h-12 max-sm:px-3"
              onClick={onRest}
            >
              Rest<span className="max-sm:sr-only"> this</span> count
            </Button>
          ) : null}
          {onAdjourn ? (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="max-sm:size-12 max-sm:px-0 sm:ml-auto"
              onClick={onAdjourn}
            >
              <HugeiconsIcon icon={PauseIcon} className="size-4 sm:hidden" />
              <span className="max-sm:sr-only">Pause the trial</span>
            </Button>
          ) : null}
        </div>
      )}
    </form>
  )
}

/** The court heard the answer and is replying: the prosecutor is shown
 *  mid-sentence, a few words at a time, as the reply is written. */
export function ListeningCard({
  speaking,
  working,
}: {
  speaking: Speaking | null
  working: string
}) {
  const react = speaking?.react ?? ""
  const question = speaking?.question ?? ""
  const clerk = speaking?.role === "clerk"
  const started = react.length > 0 || question.length > 0
  return (
    <div
      className="space-y-4 border-2 border-primary bg-card p-5 sm:p-6"
      role="status"
      aria-live="polite"
    >
      <p className={EYEBROW}>{clerk ? "The clerk" : "The court heard you"}</p>
      {started ? (
        <div className="space-y-3">
          {react ? (
            <div>
              <Spoken
                text={react}
                className={
                  question
                    ? "text-muted-foreground italic"
                    : "font-heading text-2xl leading-snug text-balance sm:text-3xl"
                }
              />
              {!question ? <Caret /> : null}
            </div>
          ) : null}
          {question ? (
            <div>
              <Spoken
                text={question}
                className="font-heading text-2xl leading-snug text-balance sm:text-3xl"
              />
              <Caret />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          <Working />
          <p className="font-heading text-2xl leading-snug">{working}</p>
        </div>
      )}
    </div>
  )
}

function Caret() {
  return (
    <span
      aria-hidden
      className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-primary"
    />
  )
}

/** The court is busy and nothing is needed from the person. */
export function WorkingCard({
  title,
  detail,
  stalled,
  retryLabel,
  busy,
  onRetry,
}: {
  title: string
  detail: string
  stalled: boolean
  retryLabel: string
  busy: string | null
  onRetry: () => void
}) {
  if (stalled) {
    return (
      <div
        className="space-y-3 border-2 border-primary bg-card p-5 sm:p-6"
        role="alert"
      >
        <p className={EYEBROW}>This is taking too long</p>
        <p className="font-heading text-2xl leading-snug">
          The court lost its place.
        </p>
        <p className="text-muted-foreground">
          Nothing you did caused this, and nothing is lost. Start this step
          again.
        </p>
        <Button
          size="lg"
          className="max-sm:w-full"
          disabled={busy !== null}
          onClick={onRetry}
        >
          {busy ?? retryLabel}
        </Button>
      </div>
    )
  }
  return (
    <div className="space-y-3 border bg-card p-5 sm:p-6" role="status">
      <p className={EYEBROW}>The court is working</p>
      <p className="font-heading text-2xl leading-snug">{title}</p>
      <Working />
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  )
}

/** The grand jury found a case: read the charges, then start the trial. */
export function StartTrialCard({
  courtCase,
  busy,
  onStart,
}: {
  courtCase: CourtCase
  busy: string | null
  onStart: () => void
}) {
  const ruling = courtCase.ruling
  const staged = useContext(Staged)
  if (!ruling) return null
  const rivals = rivalsOf(
    courtCase.exhibits.find((one) => one.kind === "competitors")?.payload ?? {}
  )
  return (
    <div className="space-y-5 border-2 border-primary bg-card p-5 sm:p-6">
      <p className={EYEBROW}>The hearing is over</p>
      <h2 className="font-heading text-3xl text-balance sm:text-4xl">
        There is a case to answer.
      </h2>
      {ruling.note ? (
        <Spoken text={ruling.note} className="text-muted-foreground" />
      ) : null}
      {rivals.length > 0 ? (
        <div className="space-y-2">
          <p className={EYEBROW}>Who you would be up against</p>
          <RivalList rivals={rivals} limit={2} wide={!staged} />
          {rivals.length > 2 ? (
            <p className="text-xs text-muted-foreground">
              {rivals.length - 2} more are listed under what the clerk found.
            </p>
          ) : null}
        </div>
      ) : null}
      <ol className="divide-y border">
        {ruling.counts.map((count) => (
          <li key={count.count} className="space-y-1 p-4">
            <p className={EYEBROW}>
              Count {count.count}: {COUNT_TITLES[count.count] ?? "The charge"}
            </p>
            <Spoken
              text={count.charge}
              className="font-heading text-lg leading-snug"
            />
            {count.evidence.length > 0 ? (
              <Spoken
                text={`Evidence: ${count.evidence.join("; ")}`}
                className="text-sm text-muted-foreground"
              />
            ) : null}
          </li>
        ))}
      </ol>
      {/* In the room the card scrolls, so the way forward stays in view. */}
      <div
        className={`space-y-2 ${
          staged
            ? "lg:sticky lg:-bottom-4 lg:-mx-6 lg:border-t lg:bg-card lg:px-6 lg:py-4"
            : ""
        }`}
      >
        <p className="text-sm text-muted-foreground">
          The prosecutor presses each count and you answer in your own words,
          until the charge is met, you rest, or the judge has heard enough. It
          uses one trial from your plan, or credits. You can pause it and come
          back.
        </p>
        <Button
          size="lg"
          className="max-sm:w-full"
          disabled={busy !== null}
          onClick={onStart}
        >
          {busy ?? "Start the trial"}
        </Button>
      </div>
    </div>
  )
}

export function ResumeCard({
  heading,
  detail,
  busy,
  onResume,
}: {
  heading: string
  detail: string
  busy: string | null
  onResume: () => void
}) {
  return (
    <div className="space-y-3 border-2 border-primary bg-card p-5 sm:p-6">
      <p className={EYEBROW}>Paused</p>
      <p className="font-heading text-2xl leading-snug">{heading}</p>
      <p className="text-muted-foreground">{detail}</p>
      <Button
        size="lg"
        className="max-sm:w-full"
        disabled={busy !== null}
        onClick={onResume}
      >
        {busy ?? "Pick up where you left off"}
      </Button>
    </div>
  )
}

const CHOICES = ["guilty", "not_proven", "dismissed"] as const

/** The jury is ready: send it out, and optionally add your own vote. */
export function JuryCard({
  busy,
  onSend,
  onSit,
}: {
  busy: string | null
  onSend: () => void
  onSit: (juror: {
    name: string
    statement: string
    votes: Record<string, string>
  }) => Promise<boolean>
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [statement, setStatement] = useState("")
  const [votes, setVotes] = useState<Record<string, string>>({
    "1": "not_proven",
    "2": "not_proven",
    "3": "not_proven",
  })
  const [seated, setSeated] = useState(false)
  return (
    <div className="space-y-5 border-2 border-primary bg-card p-5 sm:p-6">
      <p className={EYEBROW}>The record is complete</p>
      <h2 className="font-heading text-3xl text-balance sm:text-4xl">
        The jury is ready to decide.
      </h2>
      <p className="text-muted-foreground">
        Five jurors read everything said so far and vote on each count. Then the
        judge reads their votes and gives the verdict.
      </p>
      {seated ? (
        <p className="border bg-secondary/40 p-3 text-sm">
          Your vote is in. It counts beside the jury&apos;s.
        </p>
      ) : open ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (
              await onSit({
                name: name.trim(),
                statement: statement.trim(),
                votes,
              })
            ) {
              setSeated(true)
              setOpen(false)
              setStatement("")
            }
          }}
          className="space-y-4 border p-4"
        >
          <p className="font-heading text-xl">Add your own vote</p>
          {([1, 2, 3] as const).map((count) => (
            <fieldset key={count} className="space-y-2">
              <legend className="text-sm font-medium">
                Count {count}: {COUNT_TITLES[count]}
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {CHOICES.map((choice) => (
                  <label
                    key={choice}
                    className={`cursor-pointer border px-2 py-2 text-center text-sm ${
                      votes[String(count)] === choice
                        ? "border-primary bg-primary/5 font-semibold"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`vote-${count}`}
                      value={choice}
                      checked={votes[String(count)] === choice}
                      onChange={() =>
                        setVotes({ ...votes, [String(count)]: choice })
                      }
                      className="sr-only"
                    />
                    {VERDICT_WORDS[choice]}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="space-y-1">
            <label
              htmlFor="juror-statement"
              className="block text-sm font-medium"
            >
              What you say to the court
            </label>
            <Textarea
              id="juror-statement"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              rows={2}
              maxLength={600}
              required
              placeholder="What the record shows you, from where you sit."
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="juror-name" className="block text-sm font-medium">
              Your name, if you want it on the record
            </label>
            <Input
              id="juror-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
            />
          </div>
          <div className="flex gap-3 *:flex-1 sm:*:flex-none">
            <Button
              type="submit"
              disabled={busy !== null || statement.trim().length === 0}
            >
              {busy ? "Adding your vote" : "Add my vote"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          className="max-sm:w-full"
          disabled={busy !== null}
          onClick={onSend}
        >
          {busy ?? "Send the jury out"}
        </Button>
        {!seated && !open ? (
          <Button
            variant="outline"
            size="lg"
            className="max-sm:w-full"
            onClick={() => setOpen(true)}
          >
            Add my own vote first
          </Button>
        ) : null}
      </div>
    </div>
  )
}
