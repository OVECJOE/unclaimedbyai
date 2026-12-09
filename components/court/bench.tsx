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
import { HugeiconsIcon } from "@hugeicons/react"
import { GavelIcon } from "@hugeicons/core-free-icons"
import { playSound } from "@/lib/sound/engine"
import type { CourtCase, CourtEvent, Speaking } from "@/lib/court"
import { COUNT_TITLES, VERDICT_WORDS } from "./labels"
import { cn } from "@/lib/utils"

type Seat = "judge" | "prosecutor" | "you" | "clerk" | "jury"

const SEATS: Seat[] = ["judge", "prosecutor", "you", "clerk", "jury"]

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

  const place = active ? SEATS.indexOf(active) : 0

  return (
    <section aria-hidden className="border bg-card">
      <div className="relative grid grid-cols-5 border-b">
        {SEATS.map((seat) => (
          <div
            key={seat}
            className={cn(
              "min-w-0 px-1.5 py-2.5 transition-colors duration-300 sm:px-4 sm:py-3",
              seat === active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <p className="flex items-center gap-1 truncate text-[0.5rem] font-semibold tracking-wide uppercase min-[400px]:text-[0.5625rem] sm:gap-1.5 sm:text-[0.625rem] sm:tracking-widest">
              {LABELS[seat]}
              {seat === "judge" ? (
                <HugeiconsIcon
                  key={knock}
                  icon={GavelIcon}
                  className={cn("size-3", knock > 0 && "court-knock")}
                />
              ) : null}
            </p>
            <p className="mt-0.5 hidden truncate font-heading text-base text-foreground sm:block">
              {seat === "judge"
                ? courtCase.judge_name
                : seat === "prosecutor"
                  ? "The prosecution"
                  : seat === "you"
                    ? "The defendant"
                    : seat === "clerk"
                      ? "The clerk"
                      : "Four jurors"}
            </p>
          </div>
        ))}
        <span
          className="court-slide absolute bottom-[-1px] left-0 h-0.5 w-1/5 bg-primary"
          style={{ transform: `translateX(${place * 100}%)` }}
        />
      </div>

      <div className="min-h-[7.5rem] px-4 py-4 sm:min-h-[8.5rem] sm:px-6 sm:py-5">
        {yourTurn ? (
          <div key="turn" className="court-line space-y-2">
            <p className="flex items-center gap-2 text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
              <span className={cn(TAG, "border-primary")}>Your turn</span>
            </p>
            <p className="font-heading text-xl font-semibold sm:text-2xl">
              The court awaits your answer.
            </p>
          </div>
        ) : now ? (
          <div
            key={now.typing ? "typing" : courtCase.events.length}
            className="court-line space-y-1.5"
          >
            <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
              {now.juror
                ? `${LABELS[now.seat]}, ${now.juror}`
                : LABELS[now.seat]}
            </p>
            <p className="line-clamp-3 font-heading text-xl leading-snug font-semibold sm:text-2xl">
              {now.text}
              {now.typing ? (
                <span className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-primary" />
              ) : null}
            </p>
          </div>
        ) : (
          <p className="font-heading text-xl font-semibold sm:text-2xl">
            The court is about to sit.
          </p>
        )}
      </div>

      {counts.length > 0 ? (
        <ol className="grid divide-y border-t sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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
              <li key={count.count} className="min-w-0 space-y-1 p-3 sm:p-4">
                <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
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
                        {standing}
                      </span>
                    ) : null}
                  </span>
                </div>
                <p className="font-heading text-lg font-semibold">
                  {COUNT_TITLES[count.count] ?? "The charge"}
                </p>
                <p
                  key={count.charge}
                  className="court-line line-clamp-2 text-sm text-muted-foreground"
                >
                  {count.charge}
                </p>
              </li>
            )
          })}
        </ol>
      ) : null}
    </section>
  )
}
