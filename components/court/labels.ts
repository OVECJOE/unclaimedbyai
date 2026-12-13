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

/** Each voice in the record has its own colour, in both themes, so a long
 *  record can be read by who is speaking before a word of it. */
export const ROLE_TONE: Record<string, string> = {
  bailiff: "text-slate-600 dark:text-slate-300",
  stenographer: "text-amber-700 dark:text-amber-300",
  grand_jury: "text-teal-700 dark:text-teal-300",
  judge: "text-rose-700 dark:text-rose-300",
  prosecutor: "text-orange-700 dark:text-orange-300",
  defendant: "text-primary",
  jury: "text-emerald-700 dark:text-emerald-300",
  clerk: "text-sky-700 dark:text-sky-300",
}

export const EXHIBITS: Record<string, string> = {
  competitors: "Who already builds it",
  ai_knowledge: "What AI already knows",
  stage: "The stage of the case",
  pages: "What the pages say",
  complaints: "What buyers complain about",
  money: "Money on the table",
}

/** The three charges, in the plain words a founder would use. */
export const COUNT_TITLES: Record<number, string> = {
  1: "Already built",
  2: "No proven demand",
  3: "No money on the table",
}

/** What a count is called: its own title at this case's stage, or the
 *  original three for a case heard before stages. */
export function countTitle(
  one: { count: number; title?: string },
  fallback = "The charge"
) {
  return one.title ?? COUNT_TITLES[one.count] ?? fallback
}

export const VERDICT_WORDS: Record<string, string> = {
  guilty: "Guilty",
  not_proven: "Not proven",
  dismissed: "Dismissed",
}

/** What each verdict means for the idea, said without court talk. */
export const VERDICT_MEANING: Record<string, string> = {
  guilty: "Proven. The evidence shows the charge is true.",
  not_proven:
    "Not proven. The evidence does not settle it, and no evidence is not a failure.",
  dismissed: "Disproven. The evidence shows the charge does not hold.",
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
