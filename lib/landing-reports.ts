import { API_ORIGIN, type CheckReport, type SearchDetail } from "@/lib/api"
import { nameToSlug } from "@/lib/utils"

/**
 * Real checks for the landing page: reports people actually ran,
 * pulled from the public searches feed. When the API has none (a fresh
 * install, or the API is down) the sections that show them stay out of
 * the page rather than filling it with stand-ins.
 *
 * Plain module, no "use client": the hero renders on the server and
 * the flip-through renders on the client, and both import from here.
 */

export type Tone = "open" | "taken" | "warn" | "muted"

export type RowKind =
  | "domain"
  | "github"
  | "x"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "chatgpt"
  | "claude"
  | "perplexity"
  | "app"

export type Row = { kind: RowKind; label: string; value: string; tone: Tone }

export type Specimen = {
  name: string
  score: number
  tier: "Excellent" | "Good" | "Okay" | "Poor"
  verdict: string
  domains: Row[]
  handles: Row[]
  ai: Row[]
  apps: Row[]
  /** The score leaves the chatbots out: they need an account. */
  partial?: boolean
  /** Set on real checks only: its report. */
  href?: string
  checkedAt?: string
}

const TIER: Record<string, Specimen["tier"]> = {
  excellent: "Excellent",
  good: "Good",
  okay: "Okay",
  poor: "Poor",
}

const DOMAIN_ORDER = ["com", "ai", "io", "co"]

const PLATFORMS: { platform: string; kind: RowKind; label: string }[] = [
  { platform: "github", kind: "github", label: "GitHub" },
  { platform: "x", kind: "x", label: "X" },
  { platform: "instagram", kind: "instagram", label: "Instagram" },
  { platform: "tiktok", kind: "tiktok", label: "TikTok" },
  { platform: "youtube", kind: "youtube", label: "YouTube" },
]

// Looked up only when a signed-in person opens the name.
const ON_OPEN = new Set(["instagram", "tiktok"])
const WHEN_OPENED = { value: "when opened", tone: "muted" as const }

function status(value: string): { value: string; tone: Tone } {
  if (value === "available") return { value: "free", tone: "open" }
  if (value === "taken") return { value: "taken", tone: "taken" }
  return { value: "couldn't check", tone: "muted" }
}

function chatbot(model: string | null): { kind: RowKind; label: string } {
  const id = (model ?? "").toLowerCase()
  if (id.includes("claude") || id.includes("anthropic")) {
    return { kind: "claude", label: "Claude" }
  }
  if (id.includes("perplexity") || id.includes("sonar")) {
    return { kind: "perplexity", label: "Perplexity" }
  }
  return { kind: "chatgpt", label: "ChatGPT" }
}

function shorten(text: string, max = 26): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

/** Turns an API report into the rows the landing cards show. */
export function reportToSpecimen(name: string, report: CheckReport): Specimen {
  const domains = [...report.domains]
    .sort((a, b) => {
      const ai = DOMAIN_ORDER.indexOf(a.tld)
      const bi = DOMAIN_ORDER.indexOf(b.tld)
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })
    .slice(0, 4)
    .map((domain) => ({
      kind: "domain" as const,
      label: domain.domain.toLowerCase(),
      ...status(domain.status),
    }))

  const handles = PLATFORMS.flatMap(({ platform, kind, label }) => {
    const row = report.socials.find((social) => social.platform === platform)
    if (!row) return []
    const answered = row.status === "available" || row.status === "taken"
    if (ON_OPEN.has(platform) && !answered) {
      return [{ kind, label, ...WHEN_OPENED }]
    }
    return [{ kind, label, ...status(row.status) }]
  })

  const found = report.apps?.status === "ok" ? report.apps.matches : null
  const apps: Row[] = !found
    ? [{ kind: "app", label: "Apps", value: "not checked", tone: "muted" }]
    : found.length === 0
      ? [{ kind: "app", label: "Apps", value: "none found", tone: "open" }]
      : found.slice(0, 3).map((match) => ({
          kind: "app" as const,
          label: shorten(match.title, 20),
          value: match.match === "exact" ? "same name" : "look-alike",
          tone: match.related ? ("taken" as const) : ("warn" as const),
        }))

  const partial = report.ai.length === 0 && report.chatbots !== "checked"
  const asked = report.ai.map((answer) => {
    const bot = chatbot(answer.model)
    if (answer.error) {
      return { ...bot, value: "couldn't ask", tone: "muted" as const }
    }
    const category = answer.association_category ?? "none"
    if (category === "none") {
      return { ...bot, value: "nothing known", tone: "open" as const }
    }
    if (category === "common_word") {
      return { ...bot, value: "a common word", tone: "warn" as const }
    }
    return {
      ...bot,
      value: shorten(answer.association ?? `a ${category}`),
      tone: "taken" as const,
    }
  })

  const ai: Row[] = partial
    ? (["ChatGPT", "Claude", "Perplexity"] as const).map((label) => ({
        ...chatbot(label),
        value: "sign up to see",
        tone: "muted",
      }))
    : asked

  return {
    name,
    partial,
    score: report.overall_score,
    tier: TIER[report.overall_risk_level] ?? "Okay",
    verdict: report.judgment,
    domains,
    handles,
    ai,
    apps,
    href: `/check/${nameToSlug(name)}`,
    checkedAt: report.created_at,
  }
}

type PublicSearch = { top_name: string }

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_ORIGIN}${path}`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

/**
 * The names checked most recently, each with its full report. Any step
 * that fails just drops that name; an empty result means "show nothing".
 */
export async function loadRealSpecimens(limit = 4): Promise<Specimen[]> {
  const feed = await getJson<{ items: PublicSearch[] }>(
    `/api/v1/searches/public-top?limit=${limit}`
  )
  if (!feed?.items.length) return []

  const specimens = await Promise.all(
    feed.items.map(async (item): Promise<Specimen | null> => {
      const search = await getJson<SearchDetail>(
        `/api/v1/searches/by-query?q=${encodeURIComponent(item.top_name)}`
      )
      const ranked = (search?.names ?? [])
        .filter((name) => name.latest_check !== null)
        .sort(
          (a, b) =>
            b.latest_check!.overall_score - a.latest_check!.overall_score
        )
      const top = ranked[0]
      if (!top?.latest_check) return null
      const report = await getJson<CheckReport>(
        `/api/v1/reports/${top.latest_check.public_id}`
      )
      if (!report) return null
      return reportToSpecimen(top.name, report)
    })
  )
  // One card per name, even if two searches landed on the same one.
  const seen = new Set<string>()
  return specimens.filter((specimen): specimen is Specimen => {
    if (!specimen || seen.has(specimen.name)) return false
    seen.add(specimen.name)
    return true
  })
}
