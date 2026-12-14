import type { Metadata } from "next"

export const SITE_NAME = "UnclaimedbyAI"
export const SITE_URL = "https://www.unclaimedbyai.com"
export const SITE_DESCRIPTION =
  "A name checker for founders and creators. Check any name against live .com registration, real social handles, and what GPT, Claude, and Perplexity already associate with it, all before you register. No name yet? We can suggest options worth checking, and Idea Court tests the idea behind them."
export const OG_PATH = "/og-image.png?v=2"

export const FREE_SEARCHES = 3
export const PRO_PRICE = 4.99
export const CURRENCY = "USD"
export const CURRENCY_SYMBOL = "$"

/**
 * What the Pro tier actually allows. The one place this lives: the
 * public pricing page and the dashboard's upgrade card both render
 * from here, so the upsell can never describe a plan that checkout
 * does not deliver. These must match the Pro row the backend seeds,
 * which is what /api/v1/plan enforces after the webhook records a
 * subscription.
 */
export const PRO_LIMITS = {
  max_searches: 50,
  max_checks_per_name: 5,
} as const

export function formatPrice(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toFixed(2)}`
}

/**
 * What a credit costs to spend, mirroring COST_* in the API's plans service.
 * Every card, table and FAQ answer renders from here.
 */
export const CREDIT_COSTS = {
  search: 2,
  recheck: 1,
  round: 1,
  trial: 8,
  visitingJudge: 4,
} as const

/** Court trials a month on each plan, and Pro's watch slots, mirroring the
 *  plan rows and WATCH_SLOTS_PRO in the API. */
export const FREE_TRIALS = 3
/** Credits a new account starts with (the API's SIGNUP_CREDIT_GRANT). */
export const SIGNUP_CREDITS = 15
/** Original logos drawn a month before each costs a credit, by plan. */
export const FREE_LOGOS = 3
export const PRO_LOGOS = 30
export const PRO_TRIALS = 10
export const PRO_WATCH_SLOTS = 25

/** What the free plan gives, in the words a founder would use. */
export const FREE_BENEFITS = [
  "Full check on any name, free: .com, .ai, .io and .co, social handles and app stores",
  "Free account adds what ChatGPT, Claude and Perplexity already say about it",
  `${FREE_SEARCHES} searches a month: describe your idea, get a checked shortlist`,
  "Idea Court hearing, free: who already builds your idea",
  `${FREE_TRIALS} Idea Court trials a month with a free account`,
  "Telegram bot and browser extension: check a name from a chat or any web page",
]

/** What a credit pack buys, said as things done rather than a unit. */
export function creditPackBenefits(credits: number): string[] {
  const trials = Math.floor(credits / CREDIT_COSTS.trial)
  return [
    `${credits} credits, yours until spent`,
    `Or ${Math.floor(credits / CREDIT_COSTS.search)} extra searches, or ${credits} re-checks`,
    trials > 0
      ? `Or ${trials} Idea Court ${trials === 1 ? "trial" : "trials"}, cross-examined live, with your documents and recordings as evidence`
      : "Mix and match across all of it",
    "Spend them on the site, in Telegram or in the extension. They never expire",
  ]
}

/** One line that says who each pack is for. Keyed by the pack's size. */
export function packPitch(credits: number): string {
  if (credits <= 20) return "Enough to settle one name."
  if (credits <= 50) return "Enough to compare a whole shortlist."
  return "Enough to name a company and keep checking."
}

export function proBenefits(limits: {
  max_searches: number
  max_checks_per_name: number
}): string[] {
  return [
    `${limits.max_searches} searches a month, with 2 free new rounds on each`,
    `${limits.max_checks_per_name} checks per name, so availability stays fresh while you decide`,
    `Watch ${PRO_WATCH_SLOTS} names: we recheck domains and handles every few hours and tell you the moment one is taken`,
    `${PRO_TRIALS} Idea Court trials a month, worth ${PRO_TRIALS * CREDIT_COSTS.trial} credits, with files and recordings as evidence`,
    "Watch alerts also show on the browser extension's badge",
    "Higher daily limits on free first checks",
  ]
}

// Mirrors the credit_packs rows (db/seed_reference.py) for static
// consumers: JSON-LD offers on the homepage and pricing page. Deploy
// updates both together — rows via migration, these at build.
const BASE_PLANS = [
  { slug: "credits-20", title: "20 credits", amount: 3.99, credits: 20 },
  { slug: "credits-50", title: "50 credits", amount: 5.99, credits: 50 },
  { slug: "credits-150", title: "150 credits", amount: 13.99, credits: 150 },
]

/** Per-credit rate of the smallest pack — the "single rate" the
 *  FAQ quotes. Exported so copy renders the number the packs
 *  actually charge instead of remembering one. */
export const BASE_RATE = BASE_PLANS[0].amount / BASE_PLANS[0].credits

export const PLANS = BASE_PLANS.map((plan) => ({
  ...plan,
  label: `${formatPrice(plan.amount / plan.credits)} per credit.`,
  benefits: creditPackBenefits(plan.credits),
  discountage: Math.round((1 - plan.amount / plan.credits / BASE_RATE) * 100),
}))

const planSummary = PLANS.map(
  (plan) => `${plan.credits} for ${formatPrice(plan.amount)}`
)

export const PRICING_DESCRIPTION = `Start free with ${FREE_SEARCHES} searches and ${FREE_TRIALS} Idea Court trials a month, and a free first check on every name. Buy credits for extra searches, re-checks, new rounds and Idea Court trials: ${planSummary
  .slice(0, -1)
  .join(", ")}, or ${planSummary[planSummary.length - 1]}.`

export type PageMetadataArgs = {
  title: string
  description: string
  path: string
}

export function pageMetadata({
  title,
  description,
  path,
}: PageMetadataArgs): Metadata {
  const url = new URL(path, SITE_URL).toString()

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      images: [OG_PATH],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_PATH],
    },
  }
}

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      image: `${SITE_URL}${OG_PATH}`,
      description: SITE_DESCRIPTION,
      // The profiles linked in the footer, so an engine can tie the
      // site entity to the accounts that corroborate it.
      sameAs: [
        "https://x.com/UnclaimedByAI",
        "https://instagram.com/unclaimedbyai",
        "https://linkedin.com/in/victorohachor",
      ],
    },
  ],
}

export const offersJsonLd = PLANS.map((plan) => ({
  "@type": "Offer",
  name: plan.title,
  description: `${plan.credits} credits, yours until spent. Run a search for 2, re-check a name for 1.`,
  price: plan.amount,
  priceCurrency: CURRENCY,
  url: `${SITE_URL}/pricing`,
  seller: { "@id": `${SITE_URL}/#organization` },
}))

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${SITE_URL}/#webapp`,
  name: SITE_NAME,
  url: SITE_URL,
  description: `A name checker for founders and creators. Check a name against live .com registration, social handles, App Store apps, and AI associations across ChatGPT, Claude, and Perplexity before you register, and every check comes back with its receipts. Chatbot answers need a free account. If you don't have a name yet, we suggest names from your brief, an editor ranks them, and every name listed has a free .com. You get ${FREE_SEARCHES} free searches, and the first check on every name is free.`,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Name checker",
  operatingSystem: "Web",
  inLanguage: "en",
  image: `${SITE_URL}${OG_PATH}`,
  offers: offersJsonLd,
  provider: { "@id": `${SITE_URL}/#organization` },
}

export const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  "@id": `${SITE_URL}/pricing#catalog`,
  name: `${SITE_NAME} pricing`,
  url: `${SITE_URL}/pricing`,
  description: PRICING_DESCRIPTION,
  inLanguage: "en",
  itemListElement: offersJsonLd,
}
