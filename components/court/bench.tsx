"use client"

// The court at a glance, in the same language as the history page: hairline
// cells, mono labels, serif lines and small outlined tags. Five seats along
// the top with a bar that slides to whoever is speaking, what they are
// saying set large beneath, and the three counts below, each showing where
// it stands and the charge as the answers have reshaped it. Everything on
// it is the case's own data. It is a picture of the case and never a
// second place to act, so it is hidden from assistive technology. Motion is
// transform and opacity only, and stops for anyone who asks for less.
import { useEffect, useRef, useState } from "react"
import { playSound } from "@/lib/sound/engine"
import type { CourtCase, CourtEvent, Speaking } from "@/lib/court"
import { COUNT_TITLES, VERDICT_WORDS } from "./labels"
import CourtPlan from "./plan"
import Portrait, { type Who } from "./portraits"
import { cn } from "@/lib/utils"

type Seat = "judge" | "prosecutor" | "you" | "clerk" | "jury"

const LABELS: Record<Seat, string> = {
  judge: "Judge",
  prosecutor: "Prosecutor",
  you: "You",
  clerk: "Clerk",
  jury: "Jury",
}

/** Which seat a voice in the record speaks from. The bailiff has no seat:
 *  the stage keeps whoever spoke last. */
function seatOf(role: string): Seat | null {
  switch (role) {
    case "judge":
      return "judge"
    case "prosecutor":
      return "prosecutor"
    case "defendant":
      return "you"
    case "stenographer":
    case "clerk":
    case "grand_jury":
      return "clerk"
    case "jury":
      return "jury"
    default:
      return null
  }
}

const JUROR_KEYS = [
  "Tired Operator",
  "Angel Investor",
  "Would-Be User",
  "Sceptical Engineer",
]

/** What the plan is showing, in a few words. */
const CAPTION: Record<Seat | "none", (juror: string | null) => string> = {
  judge: () => "The judge presides from the bench",
  prosecutor: () => "The prosecutor rises to the lectern",
  you: () => "You take the witness stand",
  clerk: () => "The clerk rises",
  jury: (juror) => (juror ? `${juror} rises` : "The jury speaks"),
  none: () => "The court is in session",
}

const TAG =
  "border px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-widest uppercase"

const VERDICT_TONE: Record<string, string> = {
  guilty: "border-destructive text-destructive",
  not_proven: "border-foreground/30 text-muted-foreground",
  dismissed: "border-primary text-primary",
}

/** The record is markdown; the stage speaks it as plain words. */
function plain(text: string): string {
  return text
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, "")
    .replace(/\s*\n+\s*/g, " ")
    .trim()
}

/** Who is speaking, and what they are saying right now. The live reply is
 *  shown as it is written; otherwise the last line on the record. */
function nowSpeaking(
  courtCase: CourtCase,
  speaking: Speaking | null
): { seat: Seat; text: string; typing: boolean; juror: string | null } | null {
  const typed = speaking
    ? [speaking.react, speaking.question].filter(Boolean).join(" ")
    : ""
  if (speaking && typed) {
    return {
      seat: seatOf(speaking.role) ?? "prosecutor",
      text: plain(typed),
      typing: true,
      juror: null,
    }
  }
  const spoken = [...courtCase.events]
    .reverse()
    .find((event: CourtEvent) => seatOf(event.role) !== null)
  if (!spoken) return null
  const named = /^The ([A-Z][A-Za-z' -]{2,40}): ([\s\S]+)$/.exec(spoken.text)
  return {
    seat: seatOf(spoken.role) as Seat,
    text: plain(spoken.role === "jury" && named ? named[2] : spoken.text),
    typing: false,
    juror: spoken.role === "jury" && named ? named[1] : null,
  }
}

/** The counts whose charge an answer has rewritten, read off the record. */
function amendedCounts(events: CourtEvent[]): Set<number> {
  const amended = new Set<number>()
  for (const event of events) {
    if (!event.text.startsWith("The charges are amended")) continue
    for (const match of event.text.matchAll(/\*\*Count (\d):\*\*/g))
      amended.add(Number(match[1]))
  }
  return amended
}

export default function CourtBench({
  courtCase,
  speaking,
}: {
  courtCase: CourtCase
  speaking: Speaking | null
}) {
  const now = nowSpeaking(courtCase, speaking)
  const verdict = courtCase.ruling?.verdict
  const counts = courtCase.ruling?.counts ?? []
  const yourTurn =
    !!courtCase.question && !courtCase.thinking && courtCase.state === "trial"
  const active: Seat | null = yourTurn ? "you" : (now?.seat ?? null)
  const amended = amendedCounts(courtCase.events)
  const onCount = courtCase.state === "trial" ? courtCase.count : null

  // The gavel falls each time the judge speaks a new line.
  const judgeLines = courtCase.events.filter(
    (one) => one.role === "judge"
  ).length
  const [knock, setKnock] = useState(0)
  const seen = useRef(judgeLines)
  useEffect(() => {
    if (judgeLines > seen.current) {
      setKnock((n) => n + 1)
      playSound("gavel", String(judgeLines))
    }
    seen.current = judgeLines
  }, [judgeLines])

  const intense =
    !!verdict ||
    !!courtCase.events.at(-1)?.text.startsWith("The charges are amended")
  const who: Who | null = !now
    ? null
    : now.seat === "jury"
      ? ((JUROR_KEYS.find((key) => key === now.juror) ??
          "Tired Operator") as Who)
      : (now.seat as Who)
  const portrait: Who = yourTurn ? "you" : (who ?? "judge")
  const portraitSeat: Seat = yourTurn ? "you" : (now?.seat ?? "judge")
  // The bench and the jury sit on the left of the frame, the defence on
  // the right, so the answer to a question looks back across the room.
  const flip = portraitSeat === "you" || portraitSeat === "prosecutor"
  const cutKey = `${portraitSeat}-${now?.juror ?? ""}-${yourTurn}-${
    now?.typing ? "typing" : courtCase.events.length
  }`

  // On a phone, once the stage has scrolled away, a slim bar under the
  // header keeps who is speaking, and what they say, in sight.
  const stage = useRef<HTMLElement>(null)
  const [away, setAway] = useState(false)
  useEffect(() => {
    const node = stage.current
    if (!node) return
    const watch = new IntersectionObserver(
      ([entry]) =>
        setAway(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-56px 0px 0px 0px" }
    )
    watch.observe(node)
    return () => watch.disconnect()
  }, [])
  const line = yourTurn
    ? "The court awaits your answer."
    : (now?.text ?? "The court is about to sit.")

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-x-0 top-14 z-20 flex items-center gap-3 border-b bg-card px-4 py-2 transition-[opacity,translate] duration-200 md:hidden",
          away ? "opacity-100" : "-translate-y-2 opacity-0"
        )}
      >
        <Portrait
          who={portrait}
          speaking={!yourTurn && !!now}
          className="w-9 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[0.5625rem] font-semibold tracking-widest text-primary uppercase">
            {yourTurn
              ? "Your turn"
              : now?.juror
                ? `${LABELS[portraitSeat]}, ${now.juror}`
                : LABELS[portraitSeat]}
          </p>
          <p className="truncate font-heading text-base leading-tight font-semibold">
            {line}
          </p>
        </div>
      </div>
      <section ref={stage} aria-hidden className="border bg-card">
        <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="border-b p-2 sm:p-3 md:border-r md:border-b-0">
            <div className="aspect-[320/192] overflow-hidden md:aspect-[320/232]">
              <CourtPlan
                speaker={active}
                juror={now?.juror ? ((now.juror as Who) ?? null) : null}
              />
            </div>
            <p className="mt-1 text-center text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
              {CAPTION[active ?? "none"](now?.juror ?? null)}
            </p>
          </div>

          <div
            key={cutKey}
            className="court-cut relative flex min-h-36 items-end gap-3 overflow-hidden p-3 sm:min-h-60 sm:gap-5 sm:p-6"
          >
            <span className="court-hatch pointer-events-none absolute inset-0" />
            {intense ? (
              <span className="court-speed pointer-events-none absolute inset-0" />
            ) : null}
            {knock > 0 && portraitSeat === "judge" ? (
              <span
                key={knock}
                className="court-sfx pointer-events-none absolute top-3 right-4 font-heading text-3xl font-semibold text-primary uppercase italic sm:text-5xl"
              >
                Knock!
              </span>
            ) : null}

            <Portrait
              who={portrait}
              speaking={!yourTurn}
              className={cn(
                "relative z-10 w-16 shrink-0 sm:w-36",
                flip && "order-last"
              )}
            />

            <div className="relative z-10 min-w-0 flex-1 self-center">
              <p className="mb-1.5 text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
                {yourTurn ? (
                  <span className={cn(TAG, "border-primary")}>Your turn</span>
                ) : now?.juror ? (
                  `${LABELS[portraitSeat]}, ${now.juror}`
                ) : (
                  LABELS[portraitSeat]
                )}
              </p>
              <div className="relative border-2 border-foreground bg-card p-3 sm:p-4">
                <span
                  className={cn(
                    "absolute top-1/2 size-3 -translate-y-1/2 rotate-45 border-foreground bg-card",
                    flip
                      ? "-right-[0.4375rem] border-t-2 border-r-2"
                      : "-left-[0.4375rem] border-b-2 border-l-2"
                  )}
                />
                {yourTurn ? (
                  <p className="font-heading text-xl font-semibold sm:text-2xl">
                    The court awaits your answer.
                  </p>
                ) : now ? (
                  <p className="line-clamp-4 font-heading text-base leading-snug font-semibold sm:line-clamp-5 sm:text-2xl">
                    {now.text}
                    {now.typing ? (
                      <span className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-primary" />
                    ) : null}
                  </p>
                ) : (
                  <p className="font-heading text-xl font-semibold sm:text-2xl">
                    The court is about to sit.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {counts.length > 0 ? (
          <ol className="grid grid-cols-3 divide-x border-t">
            {counts.map((count) => {
              const ruled = verdict?.counts.find(
                (one) => one.count === count.count
              )
              const standing = ruled
                ? null
                : onCount === count.count
                  ? "Being questioned"
                  : onCount !== null && count.count < onCount
                    ? "Heard"
                    : null
              return (
                <li
                  key={count.count}
                  className="min-w-0 space-y-1 p-2.5 sm:p-4"
                >
                  <div className="flex flex-col items-start gap-1 sm:min-h-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
                    <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                      Count {count.count}
                    </p>
                    <span className="flex items-center gap-1.5">
                      {amended.has(count.count) ? (
                        <span
                          key={`amended-${count.count}`}
                          className={cn(
                            TAG,
                            "court-pop border-primary text-primary"
                          )}
                        >
                          Amended
                        </span>
                      ) : null}
                      {ruled ? (
                        <span
                          className={cn(
                            TAG,
                            "court-pop",
                            VERDICT_TONE[ruled.verdict] ?? ""
                          )}
                        >
                          {VERDICT_WORDS[ruled.verdict] ?? ruled.verdict}
                        </span>
                      ) : standing ? (
                        <span
                          className={cn(
                            TAG,
                            standing === "Being questioned"
                              ? "border-primary text-primary"
                              : "border-foreground/30 text-muted-foreground"
                          )}
                        >
                          {standing === "Being questioned" ? (
                            <>
                              <span className="sm:hidden">Now</span>
                              <span className="hidden sm:inline">
                                {standing}
                              </span>
                            </>
                          ) : (
                            standing
                          )}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="font-heading text-sm leading-tight font-semibold sm:text-lg">
                    {COUNT_TITLES[count.count] ?? "The charge"}
                  </p>
                  <p
                    key={count.charge}
                    className="court-line line-clamp-2 hidden text-sm text-muted-foreground sm:block"
                  >
                    {count.charge}
                  </p>
                </li>
              )
            })}
          </ol>
        ) : null}
      </section>
    </>
  )
}
