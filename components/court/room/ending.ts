// How a trial ends, played out in order: the judge directs the jury, the
// jurors give their view, the foreperson reads each count, the judge rules on
// it, the scales settle and the sentence is passed.
import { useEffect, useState } from "react"
import type { CourtCase } from "@/lib/court"
import { LABELS, type Seat } from "../bench"
import { COUNT_TITLES, OVERALL_WORDS, VERDICT_WORDS } from "../labels"
import { whoSpeaks } from "../record"
import { clip, words } from "./said"
import type { Shot } from "./world"

export const JURORS = [
  "Tired Operator",
  "Angel Investor",
  "Would-Be User",
  "Sceptical Engineer",
]
// The juror at the end of the front row stands to read the verdict.
const FOREPERSON = 3

export type Beat = {
  seat: Seat
  name: string
  text: string
  juror: number
  shot: Shot
  /** Said under the room while nobody has the floor. */
  note?: string
  /** The foreperson is on their feet. */
  standing?: boolean
  /** The ruling on one count, stamped as it is said. */
  stamp?: { count: number; verdict: string }
  gavel?: boolean
  scales?: boolean
}

const judge = (text: string, more?: Partial<Beat>): Beat => ({
  seat: "judge",
  name: LABELS.judge,
  text,
  juror: 0,
  shot: "bench",
  ...more,
})

const foreperson = (text: string): Beat => ({
  seat: "jury",
  name: "Foreperson",
  text,
  juror: FOREPERSON,
  shot: "jury",
  standing: true,
})

/** What the jury itself found on a count, from the votes cast. */
function finding(tally: Record<string, number> = {}) {
  const ranked = Object.entries(tally).sort((a, b) => b[1] - a[1])
  const all = ranked.reduce((sum, [, votes]) => sum + votes, 0)
  const [first, second] = ranked
  if (!first || !first[1]) return null
  if (second && second[1] === first[1]) return { text: "We are divided." }
  return {
    verdict: first[0],
    text: `We find: ${VERDICT_WORDS[first[0]]?.toLowerCase()}, ${first[1]} votes of ${all}.`,
  }
}

function beatsOf(courtCase: CourtCase): Beat[] {
  const said = courtCase.events.filter((one) => one.phase === "deliberation")
  const direction = said.findLast((one) => one.role === "judge")
  const jury = said.filter((one) => one.role === "jury")
  const verdict = courtCase.ruling?.verdict
  const beats: Beat[] = []
  if (direction) beats.push(judge(direction.text))
  for (const event of jury) {
    const name = /^The ([^:]{3,40}):/.exec(event.text)?.[1]
    beats.push({
      seat: "jury",
      name: name ?? LABELS.jury,
      text: whoSpeaks(event).text,
      juror: Math.max(0, JURORS.indexOf(name ?? "")),
      shot: "jury",
    })
  }
  if (!verdict) {
    if (!jury.length)
      beats.push({
        ...judge("", { shot: "jury" }),
        note: "The jury is conferring.",
      })
    return beats
  }
  for (const one of verdict.counts) {
    const found = finding(verdict.split?.[String(one.count)])
    const ruled = VERDICT_WORDS[one.verdict] ?? one.verdict
    if (found)
      beats.push(
        foreperson(
          `Count ${one.count}, ${COUNT_TITLES[one.count] ?? "the charge"}. ${found.text}`
        )
      )
    beats.push(
      judge(
        `${found?.verdict === one.verdict ? "So entered" : "The court rules"}: ${ruled.toLowerCase()}. ${one.why}`,
        {
          standing: true,
          gavel: true,
          stamp: { count: one.count, verdict: one.verdict },
        }
      )
    )
  }
  beats.push({
    ...judge("", { shot: "scales", scales: true }),
    note: "The scales settle.",
  })
  beats.push(
    judge(
      `${OVERALL_WORDS[verdict.overall] ?? "The verdict is in"}. ${verdict.sentence[0] ? `The sentence: ${verdict.sentence[0]}` : verdict.note}`,
      { gavel: true, scales: true }
    )
  )
  return beats
}

// Long enough to be typed out and then read.
const lasts = (beat: Beat) =>
  beat.text ? words(clip(beat.text, 170)).length * 55 + 3000 : 3200

/** Plays the ending of a trial watched to its close. A case opened after the
 *  verdict, or by someone who asked for less motion, shows it at once. */
export function useEnding(courtCase: CourtCase, sitting: boolean) {
  const verdict = courtCase.ruling?.verdict
  const [watched] = useState(() => !verdict)
  const [skipped, setSkipped] = useState(false)
  const [at, setAt] = useState(0)
  const playing =
    watched &&
    !skipped &&
    !courtCase.stalled &&
    (courtCase.deliberating || !!verdict)
  const beats = playing ? beatsOf(courtCase) : []
  const index = Math.min(at, beats.length - 1)
  const beat = beats[index] ?? null
  const more = index < beats.length - 1
  const wait = beat ? lasts(beat) : 0

  const on = !!beat
  const decided = !!verdict
  useEffect(() => {
    if (!sitting || !on || (!more && !decided)) return
    const id = window.setTimeout(() => {
      if (more) setAt(index + 1)
      else setSkipped(true)
    }, wait)
    return () => clearTimeout(id)
  }, [sitting, on, index, more, wait, decided])

  return {
    beat,
    key: beat ? `${index} ${beat.name}` : "",
    /** The counts ruled on so far. */
    ruled: beats.slice(0, index + 1).flatMap((one) => one.stamp ?? []),
    skip: verdict ? () => setSkipped(true) : null,
  }
}
