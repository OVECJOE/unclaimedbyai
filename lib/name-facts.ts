import type { CheckReport } from "@/lib/api"
import { aiVerdict } from "@/lib/result-mappers"

/**
 * The answer to "is this name still free?", read straight off one
 * check. Pure functions, shared by the public name page and the public
 * search page so both say the same thing the same way.
 */

type Facts = {
  comStatus: "free" | "taken" | "unknown"
  freeDomains: CheckReport["domains"]
  domainsChecked: number
  openHandles: number
  takenHandles: CheckReport["socials"]
  handlesChecked: number
  peak: number
  confused: CheckReport["ai"]
  answered: number
  /** A nearly identical existing name decided the AI verdict. */
  lookalike: string | null
}

/** At or above this a chatbot's answer counts as knowing the name. */
const COLLISION_AT = 30

const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
]

function count(n: number): string {
  return n >= 0 && n < WORDS.length ? WORDS[n] : String(n)
}
export function factsOf(report: CheckReport): Facts {
  const com = report.domains.find((domain) => domain.tld === "com")
  const known = report.domains.filter(
    (domain) => domain.status === "available" || domain.status === "taken"
  )
  const socials = report.socials.filter(
    (social) => social.status === "available" || social.status === "taken"
  )
  const answers = report.ai.filter((row) => !row.error)
  return {
    comStatus:
      com?.status === "available"
        ? "free"
        : com?.status === "taken"
          ? "taken"
          : "unknown",
    freeDomains: report.domains.filter(
      (domain) => domain.status === "available"
    ),
    domainsChecked: known.length,
    openHandles: socials.filter((social) => social.status === "available")
      .length,
    takenHandles: socials.filter((social) => social.status === "taken"),
    handlesChecked: socials.length,
    peak: answers.reduce(
      (best, row) => Math.max(best, row.collision_confidence ?? 0),
      0
    ),
    confused: answers.filter(
      (row) => (row.collision_confidence ?? 0) >= COLLISION_AT
    ),
    answered: answers.length,
    lookalike:
      aiVerdict(report) === "hard"
        ? (report.apps?.matches.find((app) => app.related)?.title ??
          answers.flatMap((row) => row.similar_brands ?? [])[0]?.name ??
          null)
        : null,
  }
}

export const PLATFORM: Record<string, string> = {
  x: "X",
  github: "GitHub",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  npm: "npm",
  linkedin: "LinkedIn",
}
export const platformName = (key: string) => PLATFORM[key] ?? key

/** The one-sentence answer, honest in both directions. */
export function answerLine(report: CheckReport): string {
  const facts = factsOf(report)
  const problems: string[] = []
  if (facts.comStatus === "taken") problems.push("the .com is taken")
  if (facts.takenHandles.length > 0) {
    const names = facts.takenHandles.map((social) =>
      platformName(social.platform)
    )
    problems.push(
      `${names.slice(0, 3).join(", ")}${names.length > 3 ? " and more" : ""} ${
        names.length === 1 ? "has" : "have"
      } the handle already`
    )
  }
  if (facts.confused.length > 0) {
    problems.push("a chatbot already ties it to another brand")
  } else if (facts.lookalike) {
    problems.push("a very similar name already exists")
  }
  if (problems.length === 0 && report.chatbots !== "checked") {
    return `So far, yes. ${
      facts.comStatus === "free" ? "The .com is free and e" : "E"
    }very handle we checked is open. Chatbots are for free accounts.`
  }
  if (problems.length === 0) {
    return `Yes. ${
      facts.comStatus === "free" ? "The .com is free, " : ""
    }every handle we checked is open, and no chatbot confused it with another brand.`
  }
  const text =
    problems.length > 1
      ? `${problems.slice(0, -1).join(", ")} and ${problems[problems.length - 1]}`
      : problems[0]
  return `Not completely. ${text.charAt(0).toUpperCase()}${text.slice(1)}.`
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const TLD_ORDER = ["com", "ai", "io", "co", "app", "dev", "net", "org"]

export type StoryTile = {
  key: string
  label: string
  detail?: string
  state: "free" | "taken" | "unknown"
}

export type NameStoryData = {
  name: string
  score: number
  domains: {
    headline: string
    sub: string
    tiles: StoryTile[]
  }
  handles: {
    headline: string
    sub: string
    tiles: StoryTile[]
  }
  chatbots: {
    headline: string
    sub: string
    models: string[]
    quote: { text: string; model: string | null } | null
    /** Hidden from this reader because they have no account. */
    locked: boolean
  }
}

/** Everything the scroll story shows, as plain data. */
export function storyFrom(
  name: string,
  score: number,
  report: CheckReport
): NameStoryData {
  const facts = factsOf(report)
  const rank = (tld: string) => {
    const index = TLD_ORDER.indexOf(tld)
    return index === -1 ? TLD_ORDER.length : index
  }
  const known = report.domains
    .filter((d) => d.status === "available" || d.status === "taken")
    .sort((a, b) => rank(a.tld) - rank(b.tld) || a.tld.localeCompare(b.tld))
  const hiddenFree = known
    .slice(8)
    .filter((d) => d.status === "available").length

  const topAi = [...facts.confused].sort(
    (a, b) => (b.collision_confidence ?? 0) - (a.collision_confidence ?? 0)
  )[0]
  const answered = report.ai.filter((row) => !row.error)
  const locked = answered.length === 0 && report.chatbots === "locked"
  const unasked = answered.length === 0 && report.chatbots === "not_asked"

  return {
    name,
    score,
    domains: {
      headline:
        facts.comStatus === "free"
          ? "The .com is free."
          : facts.comStatus === "taken"
            ? "The .com is taken."
            : "We couldn't confirm the .com.",
      sub: `${facts.freeDomains.length} of ${facts.domainsChecked} web address endings are free to register${
        hiddenFree > 0 ? `, including ${hiddenFree} not shown here` : ""
      }.`,
      tiles: known.slice(0, 8).map((d) => ({
        key: d.tld,
        label: `.${d.tld}`,
        state: d.status === "available" ? "free" : "taken",
      })),
    },
    handles: {
      headline:
        facts.handlesChecked === 0
          ? "We couldn't confirm the usernames."
          : facts.takenHandles.length === 0
            ? "Every username is open."
            : facts.openHandles === 0
              ? "Every username is taken."
              : `${cap(count(facts.takenHandles.length))} of ${count(facts.handlesChecked)} usernames ${
                  facts.takenHandles.length === 1 ? "is" : "are"
                } already taken.`,
      sub:
        facts.handlesChecked === 0
          ? "Social platforms didn't answer, so nothing is guessed."
          : `${facts.openHandles} of ${facts.handlesChecked} are still open for @${name.toLowerCase().replace(/\s+/g, "")}.`,
      tiles: report.socials
        .filter((s) => s.status === "available" || s.status === "taken")
        .map((s) => ({
          key: s.platform,
          label: platformName(s.platform),
          state: s.status === "available" ? "free" : "taken",
        })),
    },
    chatbots: {
      locked,
      headline: locked
        ? "Free accounts see what chatbots say."
        : unasked
          ? "Chatbots weren’t asked this time."
          : answered.length === 0
            ? "The chatbots didn't answer."
            : facts.confused.length === 0
              ? facts.lookalike
                ? "A very similar name exists."
                : "No chatbot confuses it."
              : `${cap(count(facts.confused.length))} of ${count(answered.length)} chatbots link it to a brand.`,
      sub: locked
        ? "Sign up to ask ChatGPT, Claude and Perplexity about this name."
        : unasked
          ? "Run a fresh check to ask ChatGPT, Claude and Perplexity."
          : answered.length === 0
            ? "The chatbot check didn't finish for this name. Run a fresh check to try again."
            : facts.confused.length === 0
              ? facts.lookalike
                ? "None tied the exact name to a brand, but a nearly identical one is already in use."
                : "We asked what they already know about the name. None tied it to another brand."
              : "Asked about this name, the strongest answer was:",
      models: answered
        .map((row) => row.model)
        .filter((model): model is string => Boolean(model)),
      quote: topAi?.association
        ? { text: topAi.association, model: topAi.model }
        : null,
    },
  }
}

export type GlanceRow = {
  label: string
  value: string
  state: "good" | "bad" | "neutral"
}

/** The result in four rows a person can read in one look. */
export function glanceOf(report: CheckReport): GlanceRow[] {
  const facts = factsOf(report)
  const rows: GlanceRow[] = [
    {
      label: ".com web address",
      value:
        facts.comStatus === "free"
          ? "Free to register"
          : facts.comStatus === "taken"
            ? "Taken"
            : "Not confirmed",
      state:
        facts.comStatus === "free"
          ? "good"
          : facts.comStatus === "taken"
            ? "bad"
            : "neutral",
    },
    {
      label: "All endings checked",
      value:
        facts.domainsChecked === 0
          ? "Not confirmed"
          : `${facts.freeDomains.length} of ${facts.domainsChecked} free`,
      state: "neutral",
    },
    {
      label: "Social usernames",
      value:
        facts.handlesChecked === 0
          ? "Not confirmed"
          : `${facts.openHandles} of ${facts.handlesChecked} open`,
      state:
        facts.handlesChecked === 0
          ? "neutral"
          : facts.takenHandles.length === 0
            ? "good"
            : "bad",
    },
  ]
  if (report.apps?.status === "ok") {
    const found = report.apps.matches.length
    rows.push({
      label: "Apps with this name",
      value: found === 0 ? "None found" : `${found} found`,
      state: found === 0 ? "good" : "bad",
    })
  }
  if (report.chatbots === "checked") {
    rows.push({
      label: "Chatbots",
      value:
        facts.confused.length === 0
          ? facts.lookalike
            ? "A similar name exists"
            : "None link it to another brand"
          : `${facts.confused.length} of ${facts.answered} link it to a brand`,
      state: facts.confused.length === 0 && !facts.lookalike ? "good" : "bad",
    })
  }
  return rows
}

const list = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
    : (items[0] ?? "")

/** Questions people ask about a name, answered from this one check. */
export function faqOf(
  name: string,
  score: number,
  tier: string,
  report: CheckReport,
  checkedOn: string
): { q: string; a: string }[] {
  const facts = factsOf(report)
  const lower = name.toLowerCase().replace(/\s+/g, "")
  const free = facts.freeDomains.map((domain) => `.${domain.tld}`)
  const open = report.socials
    .filter((social) => social.status === "available")
    .map((social) => platformName(social.platform))
  const taken = facts.takenHandles.map((social) =>
    platformName(social.platform)
  )

  const com =
    facts.comStatus === "free"
      ? `Yes. ${lower}.com was free to register when we checked on ${checkedOn}.`
      : facts.comStatus === "taken"
        ? `No. ${lower}.com was already registered when we checked on ${checkedOn}.`
        : `We could not confirm ${lower}.com when we checked on ${checkedOn}.`
  const endings =
    free.length > 0
      ? ` These endings were also free: ${list(free.slice(0, 8))}.`
      : facts.domainsChecked > 0
        ? " None of the other endings we looked at were free."
        : ""

  const items = [
    {
      q: `Is ${lower}.com available?`,
      a: `${com}${endings} Names get registered every day, so check again just before you buy.`,
    },
    {
      q: `Is the username ${lower} free on social media?`,
      a:
        facts.handlesChecked === 0
          ? `The social sites did not answer, so we did not guess.`
          : `${open.length > 0 ? `Open: ${list(open)}. ` : ""}${
              taken.length > 0 ? `Already taken: ${list(taken)}. ` : ""
            }We asked each site live on ${checkedOn}.`.trim(),
    },
  ]
  const asked = report.chatbots === "checked"
  if (asked && facts.answered > 0) {
    items.push({
      q: `Do ChatGPT, Claude and Perplexity already know ${name}?`,
      a:
        facts.confused.length === 0
          ? facts.lookalike
            ? `None tied the exact name to a brand, but a very similar name, ${facts.lookalike}, already exists.`
            : `No. We asked ${facts.answered} chatbots what they know about ${name}, and none tied it to another brand.`
          : `Yes. ${facts.confused.length} of ${facts.answered} chatbots link ${name} to an existing brand, so people searching for it may find that brand first.`,
    })
  }
  items.push(
    {
      q: `Is ${name} a good name for a business?`,
      a: `It scored ${score} out of 100 (${tier.toLowerCase()}). The score weighs the web address${asked ? ", the social usernames, and what chatbots already know" : " and the social usernames"}. A name is only as good as it is easy to say and remember, so say it out loud to a few people too.`,
    },
    {
      q: `How was ${name} checked?`,
      a: `We looked up the domain registry live, asked each social site whether the username exists${asked ? ", searched the app stores, and asked chatbots what they know" : " and searched the app stores"}. Nothing is guessed: when a site does not answer, we say so.`,
    },
    {
      q: `What if ${name} is taken?`,
      a: `Try a different ending or a small variation, or tell us your idea and we suggest names with a free .com.`,
    }
  )
  return items
}
