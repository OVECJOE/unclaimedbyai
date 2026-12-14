import type { Design } from "@/lib/wordmark"

export interface NameResult {
  name: string
  mark?: Design | null
  rationale?: string | null
  score: number
  tier: "Excellent" | "Good" | "Okay" | "Poor"
  // null = the check could not tell; never render it as taken.
  domains: { tld: "com" | "ai" | "io" | "co"; available: boolean | null }[]
  socials: {
    platform: "github" | "npm" | "x" | "instagram"
    available: boolean | null
  }[]
  aiAssociation:
    | "Low"
    | "Medium"
    | "High"
    | "Very High"
    // Chatbots are for accounts: hidden, or never asked.
    | "Locked"
    | "Not asked"
}

export const ITEMS_PER_PAGE = 10
