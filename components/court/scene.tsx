"use client"

// The courtroom itself: the bench, the lectern, the witness stand, the jury
// box and the clerk's desk, with whoever is speaking lit and talking in a
// dialogue box beneath. It is a picture of the case, never a second place
// to act: the real controls stay in the cards, so the whole scene is hidden
// from assistive technology and holds no links or buttons.
import { useEffect, useRef, useState } from "react"
import type { CourtCase, CourtEvent, Speaking } from "@/lib/court"
import { OVERALL_WORDS } from "./labels"
import { cn } from "@/lib/utils"

type Seat = "judge" | "prosecutor" | "you" | "clerk" | "jury"

const SEAT_NAMES: Record<Seat, string> = {
  judge: "Judge",
  prosecutor: "Prosecutor",
  you: "You",
  clerk: "Clerk",
  jury: "Jury",
}

const SEAT_TONE: Record<Seat, string> = {
  judge: "text-rose-700 dark:text-rose-300",
  prosecutor: "text-orange-700 dark:text-orange-300",
  you: "text-primary",
  clerk: "text-sky-700 dark:text-sky-300",
  jury: "text-emerald-700 dark:text-emerald-300",
}

/** Which seat a voice in the record speaks from. The bailiff has no seat:
 *  the scene keeps whoever spoke last. */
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

const JURORS = [
  { key: "Tired Operator", short: "Operator" },
  { key: "Angel Investor", short: "Investor" },
  { key: "Would-Be User", short: "User" },
  { key: "Sceptical Engineer", short: "Engineer" },
]

/** The record is markdown; the stage speaks it as plain words. */
function plain(text: string): string {
  return text
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, "")
    .replace(/\s*\n+\s*/g, " ")
    .trim()
}

/** A figure drawn on a twelve by fourteen grid of squares, in the voice's
 *  colour: the face a pale tint of it, the clothes solid, and one thing
 *  that says who they are (a wig, a tie, a book, glasses). The mouth moves
 *  while they speak. */
function Figure({
  seat,
  active,
  small = false,
}: {
  seat: Seat
  active: boolean
  small?: boolean
}) {
  return (
    <svg
      viewBox="0 0 12 14"
      shapeRendering="crispEdges"
      className={cn(
        "block fill-current",
        SEAT_TONE[seat],
        small ? "h-5 w-[1.0625rem]" : "h-11 w-[2.375rem] sm:h-14 sm:w-12",
        active && "court-speaker"
      )}
    >
      <g opacity={active ? 1 : 0.7}>
        {/* the body and arms */}
        <rect x="2" y="6" width="8" height="8" />
        <rect x="1" y="7" width="1" height="5" />
        <rect x="10" y="7" width="1" height="5" />
        {/* the face */}
        <rect x="3" y="1" width="6" height="5" opacity="0.4" />
        <rect x="4" y="3" width="1" height="1" className="fill-foreground" />
        <rect x="7" y="3" width="1" height="1" className="fill-foreground" />
        <rect
          x="5"
          y="5"
          width="2"
          height="1"
          className={cn("fill-foreground", active && "court-mouth")}
        />
        {seat === "judge" ? (
          <>
            <rect
              x="2"
              y="0"
              width="8"
              height="2"
              className="fill-foreground"
              opacity="0.85"
            />
            <rect
              x="1"
              y="2"
              width="2"
              height="4"
              className="fill-foreground"
              opacity="0.85"
            />
            <rect
              x="9"
              y="2"
              width="2"
              height="4"
              className="fill-foreground"
              opacity="0.85"
            />
            <rect x="5" y="6" width="2" height="4" className="fill-card" />
          </>
        ) : null}
        {seat === "prosecutor" ? (
          <>
            <rect
              x="3"
              y="0"
              width="6"
              height="1"
              className="fill-foreground"
            />
            <rect x="5" y="6" width="2" height="1" className="fill-card" />
            <rect
              x="5.5"
              y="7"
              width="1"
              height="5"
              className="fill-foreground"
            />
          </>
        ) : null}
        {seat === "clerk" ? (
          <>
            <rect
              x="3"
              y="2"
              width="3"
              height="3"
              fill="none"
              className="stroke-foreground"
              strokeWidth="0.4"
            />
            <rect
              x="6"
              y="2"
              width="3"
              height="3"
              fill="none"
              className="stroke-foreground"
              strokeWidth="0.4"
            />
            <rect x="3" y="9" width="6" height="4" className="fill-card" />
            <rect
              x="5.7"
              y="9"
              width="0.6"
              height="4"
              className="fill-foreground"
            />
          </>
        ) : null}
        {seat === "you" ? (
          <rect x="7" y="10" width="4" height="4" className="fill-foreground" />
        ) : null}
        {seat === "jury" ? (
          <rect
            x="3"
            y="0"
            width="6"
            height="2"
            className="fill-foreground"
            opacity="0.6"
          />
        ) : null}
      </g>
    </svg>
  )
}

/** Furniture: a top edge and a front panel, so it reads as a desk. */
function Desk({ className }: { className?: string }) {
  return (
    <span className={cn("block", className)}>
      <span className="block h-1 bg-foreground" />
      <span className="block h-2 bg-foreground/60" />
    </span>
  )
}

function Plate({ children }: { children: React.ReactNode }) {
  return (
    <span className="mt-1 font-mono text-[0.5625rem] tracking-[0.12em] text-muted-foreground uppercase">
      {children}
    </span>
  )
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

const STAMP_WORDS: Record<string, string> = {
  guilty: "Guilty as charged",
  not_proven: "Not proven",
  dismissed: "Case dismissed",
}

export default function CourtroomScene({
  courtCase,
  speaking,
}: {
  courtCase: CourtCase
  speaking: Speaking | null
}) {
  const now = nowSpeaking(courtCase, speaking)
  const verdict = courtCase.ruling?.verdict
  const closed = courtCase.state === "closed"
  const yourTurn =
    !!courtCase.question && !courtCase.thinking && courtCase.state === "trial"
  const last = courtCase.events.at(-1)
  const amended = !!last?.text.startsWith("The charges are amended")
  const looking =
    courtCase.state === "hearing" ||
    !!last?.text.startsWith("The clerk looked into")

  // The gavel falls each time the judge speaks a new line, and on the verdict.
  const judgeLines = courtCase.events.filter(
    (one) => one.role === "judge"
  ).length
  const [swing, setSwing] = useState(0)
  const seen = useRef(judgeLines)
  useEffect(() => {
    if (judgeLines > seen.current) setSwing((n) => n + 1)
    seen.current = judgeLines
  }, [judgeLines])

  const active: Seat | null = yourTurn ? "you" : (now?.seat ?? null)
  const stamp = verdict
    ? (STAMP_WORDS[verdict.overall] ?? OVERALL_WORDS[verdict.overall])
    : closed
      ? STAMP_WORDS.dismissed
      : null

  return (
    <div aria-hidden className="court-scene border bg-card">
      <div className="relative overflow-hidden">
        <div className="flex items-center justify-center gap-3 border-b bg-muted/60 py-1.5">
          <span className="font-heading text-base tracking-wide text-foreground/80 uppercase sm:text-lg">
            Idea Court
          </span>
        </div>
        <div className="court-floor grid grid-cols-[1fr_1.4fr_1fr] items-end gap-2 px-3 pt-4 pb-3 sm:px-6 sm:pt-6">
          <div className="flex flex-col items-center gap-1 self-start">
            <Figure seat="clerk" active={active === "clerk"} />
            <Desk className="w-14 sm:w-20" />
            <Plate>Clerk</Plate>
            {looking ? (
              <span className="court-glass font-mono text-[0.5625rem] tracking-widest text-sky-700 uppercase dark:text-sky-300">
                Checking
              </span>
            ) : null}
          </div>

          <div className="relative flex flex-col items-center gap-1 self-start">
            <Figure seat="judge" active={active === "judge"} />
            <Desk className="w-24 sm:w-36" />
            <svg
              key={swing}
              viewBox="0 0 10 10"
              shapeRendering="crispEdges"
              className={cn(
                "absolute right-0 bottom-6 h-6 w-6 origin-bottom-left fill-foreground sm:right-3 sm:bottom-7 sm:h-8 sm:w-8",
                swing > 0 && "court-gavel"
              )}
            >
              <rect x="1" y="4" width="7" height="1" />
              <rect x="6" y="1" width="3" height="5" />
            </svg>
            <Plate>{courtCase.judge_name}</Plate>
          </div>

          <div className="flex flex-col items-center gap-1 self-start">
            <span className="grid grid-cols-4 gap-1 sm:gap-1.5">
              {JURORS.map((juror) => (
                <span key={juror.key} className="flex flex-col items-center">
                  <Figure
                    seat="jury"
                    small
                    active={
                      active === "jury" &&
                      (now?.juror === juror.key || now?.juror === null)
                    }
                  />
                </span>
              ))}
            </span>
            <Desk className="w-full max-w-28" />
            <Plate>Jury</Plate>
          </div>

          <div className="flex flex-col items-center gap-1 pt-3">
            <Figure seat="prosecutor" active={active === "prosecutor"} />
            <Desk className="w-12 sm:w-16" />
            <Plate>Prosecutor</Plate>
          </div>

          <div className="flex flex-col items-center pt-3 text-center">
            <span className="font-mono text-[0.5625rem] tracking-[0.12em] text-muted-foreground uppercase">
              Case {courtCase.id.slice(0, 8)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1 pt-3">
            <Figure seat="you" active={active === "you"} />
            <Desk className="w-12 sm:w-16" />
            <Plate>{yourTurn ? "Your turn" : "You"}</Plate>
          </div>
        </div>

        {amended ? (
          <span
            key={`amended-${courtCase.events.length}`}
            className="court-stamp court-stamp-top absolute top-3 left-1/2 border-2 border-primary px-2 py-1 font-heading text-lg tracking-wide text-primary uppercase sm:text-xl"
          >
            Charges amended
          </span>
        ) : null}

        {stamp ? (
          <span
            className={cn(
              "court-stamp absolute top-[70%] left-1/2 border-4 px-2 py-0.5 font-heading text-xl tracking-wide uppercase sm:px-3 sm:py-1 sm:text-4xl",
              verdict?.overall === "guilty"
                ? "border-red-600 text-red-600"
                : verdict?.overall === "dismissed" || (!verdict && closed)
                  ? "border-primary text-primary"
                  : "border-muted-foreground text-muted-foreground"
            )}
          >
            {stamp}
          </span>
        ) : null}
      </div>

      {yourTurn ? (
        <p className="border-t p-3 font-mono text-[0.6875rem] tracking-widest text-primary uppercase sm:p-4">
          The court awaits your answer
        </p>
      ) : now ? (
        <div className="border-t p-3 sm:p-4">
          <p
            className={cn(
              "text-[0.6875rem] font-semibold tracking-widest uppercase",
              SEAT_TONE[now.seat]
            )}
          >
            {now.juror
              ? `${SEAT_NAMES[now.seat]}, ${now.juror}`
              : SEAT_NAMES[now.seat]}
          </p>
          <p
            key={now.typing ? "typing" : `${courtCase.events.length}`}
            className="court-line mt-1 line-clamp-3 font-heading text-lg leading-snug sm:text-xl"
          >
            {now.text}
            {now.typing ? (
              <span className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-primary" />
            ) : null}
          </p>
        </div>
      ) : null}
    </div>
  )
}
