"use client"

// What was said in court, and what the clerk found: both open on a tap, so
// the page leads with the answer and keeps the detail one tap away.
import { useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"
import type {
  CourtCase,
  CourtEvent,
  CourtExhibit,
  CourtStage,
} from "@/lib/court"
import { PagesBody, StageBody } from "./stage-note"
import { EXHIBITS, ROLE_TONE, ROLES } from "./labels"
import Portrait, { faceOf } from "./portraits"
import RivalList, { rivalsOf } from "./rivals"
import Spoken from "./spoken"

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

function Section({
  title,
  count,
  open,
  onToggle,
  children,
}: {
  title: string
  count: number
  open: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <section className="border bg-card">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5"
      >
        <span className="font-heading text-xl">
          {title} <span className="text-muted-foreground">({count})</span>
        </span>
        <HugeiconsIcon
          icon={open ? ArrowUp01Icon : ArrowDown01Icon}
          className="size-5"
        />
      </button>
      {open ? <div className="border-t p-4 sm:p-5">{children}</div> : null}
    </section>
  )
}

function names(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((one): one is string => typeof one === "string")
    : []
}

function Exhibit({
  exhibit,
  letter,
}: {
  exhibit: CourtExhibit
  letter: string
}) {
  const payload = exhibit.payload
  const models = Array.isArray(payload.models)
    ? (payload.models as { model: string; tools: string[] }[])
    : []
  return (
    <div className="space-y-2 border p-4">
      <p className={EYEBROW}>Exhibit {letter}</p>
      <p className="font-heading text-lg">
        {EXHIBITS[exhibit.kind] ?? exhibit.kind}
      </p>
      {exhibit.kind === "competitors" ? (
        <>
          {rivalsOf(payload).length > 0 ? (
            <RivalList rivals={rivalsOf(payload)} />
          ) : null}
          <ul
            className={`flex flex-wrap gap-2 ${rivalsOf(payload).length > 0 ? "hidden" : ""}`}
          >
            {names(payload.names).map((name) => (
              <li key={name} className="border px-2.5 py-1 text-sm">
                {name}
              </li>
            ))}
            {names(payload.names).length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Nothing. The search found no product in this market.
              </li>
            ) : null}
          </ul>
          {names(payload.customer_words).length > 0 ? (
            <p className="text-sm text-muted-foreground">
              Words these customers use:{" "}
              {names(payload.customer_words).join(", ")}
            </p>
          ) : null}
        </>
      ) : null}
      {exhibit.kind === "stage" ? (
        <StageBody stage={payload as unknown as CourtStage} />
      ) : null}
      {exhibit.kind === "pages" ? <PagesBody payload={payload} /> : null}
      {exhibit.kind === "ai_knowledge"
        ? models.map((one) => (
            <p key={one.model} className="text-sm">
              <span className="font-semibold">
                {one.model.split("/").pop()}
              </span>{" "}
              <span className="text-muted-foreground">
                {one.tools.length > 0
                  ? `already knows: ${one.tools.join(", ")}`
                  : "knows nothing of this market"}
              </span>
            </p>
          ))
        : null}
    </div>
  )
}

export function Exhibits({ courtCase }: { courtCase: CourtCase }) {
  const [open, setOpen] = useState(false)
  if (courtCase.exhibits.length === 0) return null
  return (
    <Section
      title="What the clerk found"
      count={courtCase.exhibits.length}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <div className="space-y-3">
        {courtCase.exhibits.map((exhibit, index) => (
          <Exhibit
            key={`${exhibit.kind}-${index}`}
            exhibit={exhibit}
            letter={String.fromCharCode(65 + index)}
          />
        ))}
      </div>
    </Section>
  )
}

/** A juror speaks as "The Tired Operator: ..."; the name belongs in the
 *  label, so the four jurors are told apart before a word is read. */
export function whoSpeaks(event: CourtEvent): { label: string; text: string } {
  const label = ROLES[event.role] ?? event.role
  if (event.role !== "jury") return { label, text: event.text }
  const named = /^(The [A-Z][A-Za-z' -]{2,40}): ([\s\S]+)$/.exec(event.text)
  return named
    ? { label: `${label}, ${named[1]}`, text: named[2] }
    : { label, text: event.text }
}

/** The record, newest at the bottom. While the trial runs the last few lines
 *  show; the rest open on a tap. A finished case starts closed. */
export function Record({
  courtCase,
  finished,
}: {
  courtCase: CourtCase
  finished: boolean
}) {
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  // The question being asked sits in "your move", so the record stops short of it.
  const events =
    !finished &&
    courtCase.question &&
    courtCase.events.at(-1)?.text === courtCase.question
      ? courtCase.events.slice(0, -1)
      : courtCase.events
  const total = events.length
  // The newest line is the one that matters: keep it in view as it arrives.
  useEffect(() => {
    const box = scroller.current
    if (box) box.scrollTop = box.scrollHeight
  }, [total, all, open])
  if (events.length === 0) return null
  const live = !finished
  const shown = live && !all ? events.slice(-4) : events
  const hidden = events.length - shown.length
  const list = (
    <ul className="space-y-4">
      {hidden > 0 ? (
        <li>
          <button
            type="button"
            onClick={() => setAll(true)}
            className="text-sm underline underline-offset-4"
          >
            Show the {hidden} earlier {hidden === 1 ? "entry" : "entries"}
          </button>
        </li>
      ) : null}
      {shown.map((event, index) => {
        const speaker = whoSpeaks(event)
        return (
          <li
            key={events.length - shown.length + index}
            className={`flex items-start gap-3 p-3 ${
              event.role === "defendant" ? "bg-primary/5" : ""
            }`}
          >
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-end justify-center overflow-hidden border bg-secondary"
            >
              <Portrait
                who={faceOf(event.role, event.text)}
                speaking={false}
                className="w-9"
              />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p
                className={`text-[0.6875rem] font-semibold tracking-widest uppercase ${
                  ROLE_TONE[event.role] ?? "text-muted-foreground"
                }`}
              >
                {speaker.label}
              </p>
              <Spoken
                text={speaker.text}
                className={
                  event.role === "judge"
                    ? "font-heading text-lg leading-snug"
                    : event.role === "stenographer" || event.role === "bailiff"
                      ? "text-sm text-muted-foreground"
                      : ""
                }
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
  if (live) {
    return (
      <section className="space-y-3 border bg-card p-4 sm:p-5">
        <h2 className="font-heading text-xl">What has been said</h2>
        <div
          ref={scroller}
          className="-mx-2 px-2 lg:max-h-[calc(100vh-18rem)] lg:overflow-y-auto"
        >
          {list}
        </div>
      </section>
    )
  }
  return (
    <Section
      title="The full record"
      count={events.length}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <div ref={scroller} className="max-w-3xl">
        {list}
      </div>
    </Section>
  )
}
