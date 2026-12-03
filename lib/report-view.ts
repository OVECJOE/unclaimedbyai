import type { CheckReport } from "./api"
import { aiVerdict, isSelfCheck } from "./result-mappers"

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

/** What the chatbots themselves showed. The stored verdict also counts app
 *  matches, so it cannot stand in for this. */
export type ChatState =
  "locked" | "skipped" | "unsure" | "known" | "faint" | "similar" | "new"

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

  // Either store answering is enough to say something.
  const appStore =
    report.apps?.status === "ok" ? report.apps.matches : undefined
  const play = report.apps?.play?.matches
  const apps = appStore || play ? [...(appStore ?? []), ...(play ?? [])] : null
  const rivals = apps?.filter((app) => app.related).length ?? 0

  const strong = answered.some((row) => (row.collision_confidence ?? 0) >= 85)
  // A verdict against the name with no app and no chatbot knowing it comes
  // from a similar brand the chatbots named.
  const chat: ChatState = !answered.length
    ? report.chatbots === "locked"
      ? "locked"
      : report.chatbots === "not_asked"
        ? "skipped"
        : "unsure"
    : strong || knowing >= 2
      ? "known"
      : knowing
        ? "faint"
        : verdict !== "clean" && !rivals
          ? "similar"
          : "new"
  const chatTone: Record<ChatState, Tone> = {
    locked: "none",
    skipped: "none",
    unsure: "none",
    known: "bad",
    faint: "warn",
    similar: verdict === "hard" ? "bad" : "warn",
    new: "good",
  }

  return {
    chat,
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
        com?.status === "available"
          ? "good"
          : com?.status === "taken"
            ? "bad"
            : "warn",
      handles: share(openHandles, counted.length),
      apps:
        apps === null ? "none" : rivals ? "bad" : apps.length ? "warn" : "good",
      ai: chatTone[chat],
    } satisfies Record<string, Tone>,
  }
}

export type ReportView = ReturnType<typeof readReport>

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`

/** The answer and what to do about it, in the order people decide: whether
 *  the name is already someone else's, then the .com, then the rest. */
export function nextStep(
  view: ReportView,
  name: string
): { title: string; body: string; buy: boolean } {
  const { com, free, verdict, rivals, takenHandles, knowing, chat } = view
  const domain = `${name.toLowerCase()}.com`
  const handles = takenHandles
    ? ` ${plural(takenHandles, "username is", "usernames are")} taken.`
    : ""
  if (verdict === "hard") {
    return {
      title: "Pick another name",
      body: rivals
        ? "An app doing the same kind of work already uses this name or one close to it."
        : knowing
          ? "Chatbots already connect this name to something else."
          : "Chatbots say a very similar business already exists.",
      buy: false,
    }
  }
  if (com?.status === "available") {
    if (verdict === "minor") {
      return {
        title: "You can take it, with care",
        body: `${domain} was free. ${knowing ? "A chatbot partly knows the name." : "It sounds close to another brand."}${handles}`,
        buy: true,
      }
    }
    if (chat === "locked" || chat === "skipped") {
      return {
        title: "Looks free so far",
        body: `${domain} was free. We haven’t asked the chatbots yet.${handles}`,
        buy: true,
      }
    }
    if (!view.answered) {
      return {
        title: "The .com is free",
        body: `No chatbot answered, so check again before you commit to the name.${handles}`,
        buy: true,
      }
    }
    return {
      title: "Take it",
      body: `${domain} was free, so register it now.${handles}`,
      buy: true,
    }
  }
  const title =
    com?.status === "taken"
      ? "The .com is taken"
      : "We couldn’t confirm the .com"
  if (free.length > 0) {
    const shown = free.slice(0, 3).map((d) => `.${d.tld}`)
    const more = free.length - shown.length
    return {
      title,
      body: `${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""} ${free.length === 1 ? "was" : "were"} free, if that works for your business.`,
      buy: false,
    }
  }
  return {
    title,
    body: "We found no free web address. Keep this name only if you can buy one.",
    buy: false,
  }
}
