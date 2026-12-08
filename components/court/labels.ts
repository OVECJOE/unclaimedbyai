// The words the court uses, in one place, so the page, the list and the
// docket all say the same thing.
import type { CourtCase, JurySplit } from "@/lib/court"

export const ROLES: Record<string, string> = {
  bailiff: "Bailiff",
  stenographer: "Stenographer",
  grand_jury: "Grand jury",
  judge: "Judge",
  prosecutor: "Prosecutor",
  defendant: "You",
  jury: "Jury",
}

export const EXHIBITS: Record<string, string> = {
  competitors: "Who already builds it",
  ai_knowledge: "What AI already knows",
  complaints: "What buyers complain about",
  money: "Money on the table",
}

/** The three charges, in the plain words a founder would use. */
export const COUNT_TITLES: Record<number, string> = {
  1: "Already built",
  2: "No proven demand",
  3: "No money on the table",
}

export const VERDICT_WORDS: Record<string, string> = {
  guilty: "Guilty",
  not_proven: "Not proven",
  dismissed: "Dismissed",
}

/** What each verdict means for the idea, said without court talk. */
export const VERDICT_MEANING: Record<string, string> = {
  guilty: "The charge stands. The evidence backs it.",
  not_proven: "Neither side proved it. The idea is not cleared.",
  dismissed: "The charge fails. The evidence does not back it.",
}

export const OVERALL_WORDS: Record<string, string> = {
  guilty: "Guilty as charged",
  not_proven: "Not proven",
  dismissed: "Case dismissed",
}

export const STEPS = [
  "Hearing",
  "Count 1",
  "Count 2",
  "Count 3",
  "Defense",
  "Jury",
  "Verdict",
] as const

/**
 * Where the case stands on the seven steps: the index of the step in
 * progress, or STEPS.length once the verdict is in. Null for a case the
 * hearing dismissed, which never has a trial to measure.
 */
export function stepOf(courtCase: CourtCase): number | null {
  const ruling = courtCase.ruling
  if (ruling?.verdict) return STEPS.length
  if (courtCase.state === "closed") return null
  if (courtCase.state === "hearing") return 0
  switch (courtCase.phase) {
    case "hearing":
      return ruling ? 1 : 0
    case "charges":
      return 1
    case "prosecution":
      return Math.min(Math.max(courtCase.count ?? 1, 1), 3)
    case "defense":
      return 4
    case "deliberation":
      return 5
    default:
      return STEPS.length
  }
}

export function splitParts(split: JurySplit | undefined, count: number) {
  const tally = split?.[String(count)]
  if (!tally) return null
  return (["guilty", "not_proven", "dismissed"] as const)
    .map((kind) => ({ kind, votes: tally[kind] ?? 0 }))
    .filter((one) => one.votes > 0)
}

export const handoff = (brief: string) =>
  `/?mode=idea&brief=${encodeURIComponent(brief)}`
