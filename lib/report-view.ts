import type { CheckReport } from "./api"
import { aiVerdict, isSelfCheck, type AiVerdict } from "./result-mappers"

export type Tone = "good" | "warn" | "bad" | "none"

const TLD_ORDER = ["com", "ai", "io", "co", "app", "dev", "net", "org"]

function tldRank(tld: string): number {
  const at = TLD_ORDER.indexOf(tld)
  return at === -1 ? TLD_ORDER.length : at
}

function share(open: number, total: number): Tone {
  if (!total) return "none"
  if (open >= total / 2) return "good"
  return open > 0 ? "warn" : "bad"
}

const AI_TONE: Record<AiVerdict, Tone> = {
  clean: "good",
  minor: "warn",
  hard: "bad",
}

/** Everything the report page says about one check, worked out once so
 *  the summary, the sections and the copied text can never disagree. */
export function readReport(report: CheckReport) {
  const domains = [...report.domains].sort(
    (a, b) => tldRank(a.tld) - tldRank(b.tld)
  )
  const free = domains.filter((d) => d.status === "available")
  const taken = domains.filter((d) => d.status === "taken")
  const unsure = domains.filter(
    (d) => d.status !== "available" && d.status !== "taken"
  )
  const com = domains.find((d) => d.tld === "com") ?? null

  const counted = report.socials.filter((s) => !isSelfCheck(s))
  const openHandles = counted.filter((s) => s.status === "available").length
  const takenHandles = counted.filter((s) => s.status === "taken").length

  const answered = report.ai.filter((row) => !row.error)
  const knowing = answered.filter(
    (row) => (row.collision_confidence ?? 0) > 0
  ).length
  const verdict = aiVerdict(report)

  const apps = report.apps?.status === "ok" ? report.apps.matches : null
  const rivals = apps?.filter((app) => app.related).length ?? 0

  return {
    domains,
    free,
    taken,
    unsure,
    com,
    countedHandles: counted.length,
    openHandles,
    takenHandles,
    answered: answered.length,
    knowing,
    verdict,
    apps,
    rivals,
    tones: {
      domains:
        com?.status === "taken" ? "warn" : share(free.length, domains.length),
      handles: share(openHandles, counted.length),
      apps:
        apps === null ? "none" : rivals ? "bad" : apps.length ? "warn" : "good",
      ai: answered.length || verdict === "hard" ? AI_TONE[verdict] : "none",
    } satisfies Record<string, Tone>,
  }
}

export type ReportView = ReturnType<typeof readReport>

/** What to do, in the order people decide: whether the name is already
 *  someone else's, then the .com, then the rest. */
export function nextStep(view: ReportView): { title: string; body: string } {
  const { com, free, verdict, rivals, takenHandles } = view
  if (verdict === "hard") {
    return {
      title: "Think twice: this name is already spoken for",
      body: rivals
        ? "An app doing a similar job goes by this name or close to it. Read the matches below before you commit."
        : "A chatbot ties this name to something that already exists. Read what they said below before you commit.",
    }
  }
  if (com?.status === "available") {
    return {
      title: "Register the .com now",
      body:
        takenHandles > 0
          ? `It was free when we checked. ${takenHandles} social ${takenHandles === 1 ? "handle is" : "handles are"} already taken, so claim the others soon.`
          : "It was free when we checked. Then claim the handles before someone else does.",
    }
  }
  const comNews =
    com?.status === "taken"
      ? "The .com is taken"
      : "We could not confirm the .com"
  if (free.length > 0) {
    const shown = free.slice(0, 3).map((d) => `.${d.tld}`)
    const more = free.length - shown.length
    return {
      title: comNews,
      body: `${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""} ${free.length === 1 ? "was" : "were"} free, if that works for your business.`,
    }
  }
  return {
    title: "No free domain found",
    body: "Only keep this name if you can buy one, or pick another from your results.",
  }
}
