import type { CheckReport, NameItem, SearchResultsPayload } from "./api"
import type { NameResult } from "./constants"
import type { GradeTier } from "./name-results"

export function diceLogo(name: string): string {
  return `https://api.dicebear.com/10.x/shapes/svg?seed=${encodeURIComponent(name)}`
}

export function toTier(level: string): GradeTier {
  const tier = level.charAt(0).toUpperCase() + level.slice(1)
  return (["Excellent", "Good", "Okay", "Poor"] as const).includes(
    tier as GradeTier
  )
    ? (tier as GradeTier)
    : "Okay"
}

export type AiVerdict = "clean" | "minor" | "hard"

/** The verdict the check stored, read from its AI pillar so the screens
 *  never re-judge raw model confidences by their own rules. A check no
 *  model answered reads as clean unless an app collided. */
export function aiVerdict(report: CheckReport): AiVerdict {
  const pillar = report.pillars.find(
    (item) => item.pillar_type === "ai_association"
  )
  if (!pillar) return "clean"
  // A matching app makes a check hard even when no model answered.
  if (pillar.score <= 15) return "hard"
  if (pillar.items_passed === 0) return "clean"
  return pillar.score <= 60 ? "minor" : "clean"
}

const ASSOCIATION_LABELS = {
  clean: "Low",
  minor: "Medium",
  hard: "High",
} as const

/** A handle nobody could confirm and that we leave to the person. */
export function isSelfCheck(social: { platform: string; status: string }) {
  return (
    social.platform === "instagram" &&
    social.status !== "available" &&
    social.status !== "taken"
  )
}

function associationOf(report: CheckReport): NameResult["aiAssociation"] {
  if (report.chatbots === "locked") return "Locked"
  const judged = report.pillars.some(
    (item) => item.pillar_type === "ai_association"
  )
  return judged ? ASSOCIATION_LABELS[aiVerdict(report)] : "Not asked"
}

const LABELS: NameResult["aiAssociation"][] = [
  "Low",
  "Medium",
  "High",
  "Very High",
  "Locked",
  "Not asked",
]

export function toNameResult(
  name: NameItem,
  report: CheckReport | null
): NameResult | null {
  if (!report) return null
  return {
    name: name.name,
    logo: diceLogo(name.name),
    rationale: name.about,
    score: report.overall_score,
    tier: toTier(report.overall_risk_level),
    domains: report.domains.map((domain) => ({
      tld: domain.tld as NameResult["domains"][number]["tld"],
      available:
        domain.status === "available"
          ? true
          : domain.status === "taken"
            ? false
            : null,
    })),
    socials: report.socials.map((social) => ({
      platform: social.platform as NameResult["socials"][number]["platform"],
      available:
        social.status === "available"
          ? true
          : social.status === "taken"
            ? false
            : null,
    })),
    aiAssociation: associationOf(report),
  }
}

export function toNameResultFromPayload(
  item: SearchResultsPayload["items"][number]
): NameResult {
  return {
    name: item.name,
    logo: diceLogo(item.name),
    rationale: item.about,
    score: item.score,
    tier: toTier(item.tier),
    domains: item.domains.map((domain) => ({
      tld: domain.tld as NameResult["domains"][number]["tld"],
      available: domain.available,
    })),
    socials: item.socials.map((social) => ({
      platform: social.platform as NameResult["socials"][number]["platform"],
      available: social.available,
    })),
    aiAssociation:
      LABELS.find((label) => label === item.aiAssociation) ?? "Not asked",
  }
}
