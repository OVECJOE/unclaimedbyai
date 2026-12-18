/**
 * What a check means for the person holding the name, read off its report:
 * the one-line answer, and what to claim, in the order to claim it.
 *
 * Pure: the check page renders from it on the server, the live page from
 * the same report once it lands.
 */
import type { CheckReport } from "@/lib/api"
import { platformName } from "@/lib/name-facts"

export type Standing = "strong" | "mixed" | "taken"

export type Claim = {
  kind: "domain" | "handle"
  /** What is claimed: "timerrow.com", "@timerrow". */
  label: string
  /** Where: ".com", "X". */
  where: string
  /** Why this one, in this place. */
  why: string
  /** The bare domain or the platform key. */
  key: string
}

export type CheckView = {
  standing: Standing
  /** The answer, in a sentence. */
  headline: string
  /** What follows it: the catch, or the next thing to do. */
  detail: string
  /** Claim these, in this order. */
  first: Claim[]
  /** Free as well, less pressing. */
  alsoFree: string[]
  taken: string[]
  /** Not confirmed either way. */
  unsure: string[]
}

/** The endings people type, in the order they reach for them. */
const DOMAIN_ORDER = ["com", "ai", "io", "co", "app", "dev", "net", "org"]
const DOMAIN_WHY: Record<string, string> = {
  com: "The address people type without thinking.",
  ai: "The ending people now expect from new software.",
  io: "The ending developers and tools reach for.",
  co: "The short ending for companies.",
  app: "An ending that says what you make.",
  dev: "The ending for developer products.",
}
const HANDLE_ORDER = ["x", "instagram", "tiktok", "youtube", "github"]
const HANDLE_WHY: Record<string, string> = {
  x: "Where launches are announced and found.",
  instagram: "Where customers look you up first.",
  tiktok: "Where new brands get discovered.",
  youtube: "Where demos and explainers live.",
  github: "Where developers look for your code.",
}

const rank = (order: string[], key: string) => {
  const at = order.indexOf(key)
  return at < 0 ? order.length : at
}

const list = (items: string[]) =>
  items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`

/** Whether the App Store answered. Only then can a page say it is clear. */
export const appsSearched = (report: CheckReport) =>
  report.apps?.status === "ok"

export function checkView(name: string, report: CheckReport): CheckView {
  const domains = [...report.domains].sort(
    (a, b) => rank(DOMAIN_ORDER, a.tld) - rank(DOMAIN_ORDER, b.tld)
  )
  const handles = [...report.socials].sort(
    (a, b) => rank(HANDLE_ORDER, a.platform) - rank(HANDLE_ORDER, b.platform)
  )
  const freeDomains = domains.filter((d) => d.status === "available")
  const freeHandles = handles.filter((h) => h.status === "available")
  const handle = (h: (typeof handles)[number]) =>
    `@${h.handle || name.toLowerCase()}`

  // The first two free endings worth having, then every free username.
  const keyDomains = freeDomains
    .filter((d) => DOMAIN_ORDER.slice(0, 6).includes(d.tld))
    .slice(0, 2)
  const first: Claim[] = [
    ...keyDomains.map((d) => ({
      kind: "domain" as const,
      label: d.domain.toLowerCase(),
      where: `.${d.tld}`,
      why: DOMAIN_WHY[d.tld] ?? "A free address for the name.",
      key: d.domain.toLowerCase(),
    })),
    ...freeHandles.map((h) => ({
      kind: "handle" as const,
      label: handle(h),
      where: platformName(h.platform),
      why: HANDLE_WHY[h.platform] ?? "Free to take.",
      key: h.platform,
    })),
  ]
  const alsoFree = freeDomains
    .filter((d) => !keyDomains.includes(d))
    .map((d) => `.${d.tld}`)
  const taken = [
    ...domains.filter((d) => d.status === "taken").map((d) => `.${d.tld}`),
    ...handles
      .filter((h) => h.status === "taken")
      .map((h) => platformName(h.platform)),
  ]
  const unsure = [
    ...domains
      .filter((d) => d.status !== "available" && d.status !== "taken")
      .map((d) => `.${d.tld}`),
    ...handles
      .filter((h) => h.status !== "available" && h.status !== "taken")
      .map((h) => platformName(h.platform)),
  ]

  const com = domains.find((d) => d.tld === "com")?.status
  const takenHandles = handles
    .filter((h) => h.status === "taken")
    .map((h) => platformName(h.platform))
  const score = report.overall_score
  const standing: Standing =
    freeDomains.length === 0 || (score < 35 && com !== "available")
      ? "taken"
      : score >= 80 && com !== "taken"
        ? "strong"
        : "mixed"

  const bestFree = keyDomains[0] ? `.${keyDomains[0].tld}` : null
  const headline =
    standing === "taken"
      ? `${name} is already someone else’s.`
      : com === "available" &&
          takenHandles.length === 0 &&
          freeHandles.length > 0
        ? `${name} is yours to take.`
        : com === "available"
          ? `${domains.find((d) => d.tld === "com")!.domain.toLowerCase()} is free.`
          : bestFree
            ? `${name} is free on ${bestFree}, not on .com.`
            : `${name} is partly free.`
  const catches: string[] = []
  if (com === "taken" && standing !== "taken") catches.push("the .com is taken")
  if (takenHandles.length) {
    catches.push(
      `${list(takenHandles)} ${takenHandles.length === 1 ? "has" : "have"} the username`
    )
  }
  const detail =
    standing === "taken"
      ? `${taken.length} of the places we checked already have it, including ${list(taken.slice(0, 3))}.`
      : catches.length
        ? `${catches.join(", and ").replace(/^./, (c) => c.toUpperCase())}. Claim the rest before someone else does.`
        : freeHandles.length === 0
          ? `${bestFree ? `The ${bestFree} is free. ` : ""}The social sites did not answer, so check the usernames before you commit.`
          : com === "available"
            ? `The .com and every username we checked are open. Claim them before someone else does.`
            : `Every username we checked is open. Claim them before someone else does.`

  return { standing, headline, detail, first, alsoFree, taken, unsure }
}
