/**
 * The record of a check in words: when it was made, the finding as one
 * sentence, and each result in a fixed order. Shared by the record on the
 * page and the one in the brand pack, so both say the same thing.
 */
import type { CheckReport } from "@/lib/api"
import { platformName } from "@/lib/name-facts"

export type Line = { what: string; status: string }

export const RESULT: Record<string, string> = {
  available: "Free",
  taken: "Taken",
}

export function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  })
}

export function list(items: string[]) {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

/** The record in one sentence, the way it would be quoted. */
export function statement(name: string, report: CheckReport) {
  const free = report.domains
    .filter((d) => d.status === "available")
    .map((d) => d.domain.toLowerCase())
  const lead =
    free.find((d) => d.endsWith(".com")) ??
    free.find((d) => d.endsWith(".ai")) ??
    free[0]
  const others = free.length - 1
  const handles = report.socials.filter((s) => s.status === "available")
  const parts = [
    lead
      ? `${lead}${others > 0 ? ` and ${others} other website address${others === 1 ? "" : "es"}` : ""} ${others > 0 ? "were" : "was"} free to register`
      : `no website address for ${name} was free to register`,
    handles.length
      ? `@${handles[0].handle} was free on ${list(handles.map((s) => platformName(s.platform)))}`
      : "",
  ].filter(Boolean)
  return `${list(parts)}.`
}

/** Free first, then taken, then not confirmed; .com before the rest. */
export function ordered(lines: Line[]) {
  const rank = (s: string) => (s === "available" ? 0 : s === "taken" ? 1 : 2)
  return [...lines].sort(
    (a, b) =>
      rank(a.status) - rank(b.status) ||
      Number(b.what.endsWith(".com")) - Number(a.what.endsWith(".com")) ||
      a.what.localeCompare(b.what)
  )
}
