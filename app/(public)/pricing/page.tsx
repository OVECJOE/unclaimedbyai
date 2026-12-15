import { HugeiconsIcon } from "@hugeicons/react"
import {
  CheckmarkCircle02Icon,
  CreditCardIcon,
  InfinityCircleIcon,
  Calendar03Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { FaqItem, FaqList } from "@/components/ui/faq-list"
import { SectionHeader } from "@/components/public/section-header"
import CreditPicker, {
  type PickerPack,
} from "@/components/pricing/credit-picker"
import GsapReveal from "@/components/about/gsap-reveal"
import { cn } from "@/lib/utils"
import RegistryField from "@/components/fields/registry-field"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { JsonLd } from "@/components/app/json-ld"
import PaymentFlag from "@/components/dashboard/payment-flag"
import { getMeServer } from "@/lib/api-server"
import {
  CREDIT_COSTS,
  CURRENCY,
  FREE_LOGOS,
  FREE_SEARCHES,
  FREE_TRIALS,
  PRO_LIMITS,
  PRO_LOGOS,
  PRO_PRICE,
  PRO_TRIALS,
  PRO_WATCH_SLOTS,
  PLANS,
  SITE_NAME,
  SITE_URL,
  formatPrice,
  pageMetadata,
  pricingJsonLd,
} from "@/lib/site"
import { FAQS } from "@/app/(public)/product/constants"
import type { Pack } from "@/lib/api"

async function loadPacks(): Promise<Pack[]> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8007"
    // Prices are the product's promise: an hour of stale cache after a
    // price change shows wrong numbers on the very page selling them
    // (checkout would still charge the truth from the row, so the page
    // would even *lie* about what it charges).
    const res = await fetch(`${base}/api/v1/packs`, {
      cache: "no-store",
    })
    if (!res.ok) return []
    const packs = (await res.json()) as Pack[]
    return packs.filter((pack) => pack.credits > 0)
  } catch {
    return []
  }
}

const PRICING_FAQ_IDS = [
  "is-unclaimedbyai-free-to-use",
  "how-do-credits-work",
  "why-would-i-check-the-same-name-more-than-once",
  "what-happens-to-my-work-if-i-stop-paying",
  "can-i-buy-the-domain-through-you",
]

const PRICING_FAQS = PRICING_FAQ_IDS.map((id) =>
  FAQS.find((faq) => faq.id === id)
).filter((faq): faq is (typeof FAQS)[number] => Boolean(faq))

const pricingFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/pricing#faq`,
  mainEntity: PRICING_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
}

const pricingBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: {
        "@type": "WebPage",
        "@id": SITE_URL,
        name: "Home",
        url: SITE_URL,
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Pricing",
      item: {
        "@type": "WebPage",
        "@id": `${SITE_URL}/pricing`,
        name: "Pricing",
        url: `${SITE_URL}/pricing`,
      },
    },
  ],
}

const CHEAPEST = Math.min(...PLANS.map((plan) => plan.amount))

export const metadata: Metadata = pageMetadata({
  title: `Pricing: free name checks, Pro ${formatPrice(PRO_PRICE)} a month`,
  description: `Checking a name is free. Pro is ${formatPrice(PRO_PRICE)} a month: ${PRO_LIMITS.max_searches} searches, ${PRO_TRIALS} Idea Court trials, ${PRO_LOGOS} logos and a watchlist of ${PRO_WATCH_SLOTS} names. Or buy credits from ${formatPrice(CHEAPEST)}, which never expire.`,
  path: "/pricing",
})

// What an assistant reading this page needs to quote it correctly: the
// free plan, the subscription and the packs, each with its price.
const planOffersJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": `${SITE_URL}/pricing#product`,
  name: `${SITE_NAME} plans`,
  description:
    "Find a name that is free: website addresses, usernames, app names and what AI chatbots say. Free to start, Pro by subscription, or pay as you go with credits.",
  brand: { "@id": `${SITE_URL}/#organization` },
  offers: [
    {
      "@type": "Offer",
      name: "Free",
      price: 0,
      priceCurrency: CURRENCY,
      url: `${SITE_URL}/pricing`,
      description: `The first check on every name, ${FREE_SEARCHES} searches, ${FREE_TRIALS} Idea Court trials and ${FREE_LOGOS} logos a month.`,
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: PRO_PRICE,
      priceCurrency: CURRENCY,
      url: `${SITE_URL}/pricing`,
      description: `${PRO_LIMITS.max_searches} searches, ${PRO_TRIALS} Idea Court trials and ${PRO_LOGOS} logos a month, and a watchlist of ${PRO_WATCH_SLOTS} names. Cancel any time.`,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: PRO_PRICE,
        priceCurrency: CURRENCY,
        billingDuration: "P1M",
      },
    },
  ],
}

const FREE_STATS = [
  { value: FREE_SEARCHES, label: "searches a month" },
  { value: FREE_TRIALS, label: "Idea Court trials" },
  { value: FREE_LOGOS, label: "logos drawn" },
]

const PRO_STATS = [
  { value: PRO_LIMITS.max_searches, label: "searches a month" },
  { value: PRO_TRIALS, label: "Idea Court trials" },
  { value: PRO_LOGOS, label: "logos drawn" },
]

const FREE_LINES = [
  "What ChatGPT, Claude and Perplexity say, with a free account",
  "Idea Court hearing: who already builds your idea",
  "Telegram bot and Chrome extension",
]

const PRO_LINES = [
  "Higher daily limits on every check",
  `${PRO_LIMITS.max_checks_per_name} checks per name, to see it change`,
  "2 free new rounds on every search",
  "Cancel any time, no questions",
]

const PROMISES = [
  {
    icon: CreditCardIcon,
    title: "No card to start",
    note: "Check names today.",
  },
  {
    icon: InfinityCircleIcon,
    title: "Credits never expire",
    note: "Buy once, use them whenever.",
  },
  {
    icon: Calendar03Icon,
    title: "Cancel Pro any time",
    note: "It stays active until the month ends.",
  },
]

function Line({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <HugeiconsIcon
        icon={CheckmarkCircle02Icon}
        className="mt-0.5 size-4 shrink-0 text-primary"
      />
      <span>{children}</span>
    </li>
  )
}

function Stats({
  stats,
  featured,
}: {
  stats: { value: number; label: string }[]
  featured?: boolean
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-3 gap-px border",
        featured ? "border-primary/30 bg-primary/20" : "bg-border"
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col gap-1.5 bg-background p-3 sm:p-4"
        >
          <span
            className={cn(
              "font-heading text-5xl leading-none tabular-nums sm:text-6xl",
              featured && "text-primary"
            )}
          >
            {stat.value}
          </span>
          <span className="text-xs text-muted-foreground sm:text-sm">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

export default async function PricingPage() {
  const packs = await loadPacks()
  const user = await getMeServer().catch(() => null)
  const signedIn = Boolean(user)

  // Live packs when the API answers, the build-time mirror otherwise,
  // so the picker always has real numbers to work with.
  const pickerPacks: PickerPack[] = packs.length
    ? packs.map((pack) => ({
        slug: pack.slug,
        title: pack.title,
        credits: pack.credits,
        amount: pack.price_minor / 100,
      }))
    : PLANS.map((plan) => ({
        slug: plan.slug,
        title: plan.title,
        credits: plan.credits,
        amount: plan.amount,
      }))

  return (
    <>
      <JsonLd data={pricingJsonLd} />
      <JsonLd data={planOffersJsonLd} />
      <JsonLd data={pricingFaqJsonLd} />
      <JsonLd data={pricingBreadcrumbJsonLd} />
      {/* Checkout returns here with ?paid=1; this announces the result
          and refreshes the server-rendered balance. */}
      <Suspense fallback={null}>
        <PaymentFlag />
      </Suspense>

      {/* The offer, and the two plans side by side */}
      <section className="relative isolate overflow-hidden border-b px-4 pt-16 pb-20 md:pt-24">
        <RegistryField quiet />
        <div className="mx-auto max-w-7xl space-y-14">
          <SectionHeader
            as="h1"
            title="Checking a name is free."
            lede={`Upgrade when you want more searches, a watch on your names and more Idea Court trials. Pro is ${formatPrice(PRO_PRICE)} a month. Or pay as you go: credits start at ${formatPrice(CHEAPEST)} and never expire.`}
          />

          <div
            data-field-avoid
            className="grid gap-3 md:grid-cols-[1fr_1.15fr]"
          >
            <article
              id="plan-free"
              className="flex flex-col gap-6 border bg-card p-6 sm:p-8"
            >
              <div>
                <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                  Free
                </h2>
                <p className="mt-3 font-heading text-7xl leading-none">$0</p>
                <p className="mt-2 text-muted-foreground">
                  Find out if a name or an idea has a chance.
                </p>
              </div>
              <Stats stats={FREE_STATS} />
              <div className="flex items-center gap-4 border bg-background p-4">
                <span className="flex size-12 shrink-0 items-center justify-center bg-primary/10 text-primary">
                  <HugeiconsIcon icon={InfinityCircleIcon} className="size-6" />
                </span>
                <span>
                  <span className="block font-medium">
                    The first check on every name
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    Websites, usernames and apps for any name, on us.
                  </span>
                </span>
              </div>
              <ul className="flex-1 space-y-3 text-sm">
                {FREE_LINES.map((line) => (
                  <Line key={line}>{line}</Line>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full bg-background"
              >
                <Link href={signedIn ? "/dashboard" : "/auth"}>
                  {signedIn ? "Open your dashboard" : "Start free"}
                </Link>
              </Button>
            </article>

            <article
              id="plan-pro"
              className="relative flex flex-col gap-6 border border-primary/30 bg-tint p-6 sm:p-8"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-1 bg-primary"
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                    Pro
                  </h2>
                  <p className="mt-3 font-heading text-7xl leading-none">
                    {formatPrice(PRO_PRICE)}
                    <span className="ms-2 font-sans text-base text-muted-foreground">
                      a month
                    </span>
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    Keep watch while you build.
                  </p>
                </div>
                <span className="shrink-0 bg-primary px-2 py-1 font-mono text-[0.625rem] font-semibold tracking-widest text-primary-foreground uppercase">
                  Most popular
                </span>
              </div>
              <Stats stats={PRO_STATS} featured />
              <div className="flex items-center gap-4 border border-primary/30 bg-background p-4">
                <span className="font-heading text-5xl leading-none text-primary tabular-nums">
                  {PRO_WATCH_SLOTS}
                </span>
                <span>
                  <span className="block font-medium">Names on your watch</span>
                  <span className="block text-sm text-muted-foreground">
                    We re-check them for you and email you the moment one is
                    taken.
                  </span>
                </span>
              </div>
              <ul className="flex-1 space-y-3 text-sm">
                {PRO_LINES.map((line) => (
                  <Line key={line}>{line}</Line>
                ))}
              </ul>
              <Button asChild size="lg" className="h-12 w-full">
                <Link href={signedIn ? "/dashboard/billing" : "/auth"}>
                  {signedIn ? "Upgrade to Pro" : "Start with Pro"}
                </Link>
              </Button>
            </article>
          </div>

          <ul
            data-field-avoid
            className="grid gap-px overflow-hidden border bg-border sm:grid-cols-3"
          >
            {PROMISES.map((promise) => (
              <li
                key={promise.title}
                className="flex items-center gap-4 bg-background p-4 sm:p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center bg-primary/10 text-primary">
                  <HugeiconsIcon icon={promise.icon} className="size-5" />
                </span>
                <span>
                  <span className="block font-medium">{promise.title}</span>
                  <span className="block text-sm text-muted-foreground">
                    {promise.note}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Credits, shown by what they do */}
      <section
        id="credits"
        className="scroll-mt-20 border-b bg-sidebar px-4 py-20 md:py-28"
      >
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader
            title="Or pay only for what you use."
            lede="One payment, no subscription. Pick a pack and see what it covers."
          />
          <GsapReveal y={24}>
            <CreditPicker packs={pickerPacks} signedIn={signedIn} />
          </GsapReveal>
          <p className="text-sm text-muted-foreground sm:text-center">
            The first check on every name stays free, and so does the Idea Court
            hearing. A visiting judge at a trial costs{" "}
            {CREDIT_COSTS.visitingJudge} more credits. Your plan&apos;s monthly
            allowance is used first.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-b px-4 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader align="start" title="Questions about money." />
          </div>
          <FaqList className="border-t">
            {PRICING_FAQS.map((faq, index) => (
              <FaqItem key={faq.id} question={faq.question} open={index === 0}>
                {faq.answer}
              </FaqItem>
            ))}
          </FaqList>
        </div>
      </section>

      {/* Last nudge */}
      <section className="px-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl space-y-8 sm:text-center">
          <SectionHeader
            title="Find your name before someone else does."
            lede="It takes under a minute, and the first check is free."
          />
          <div className="flex flex-wrap gap-3 sm:justify-center">
            <Button size="lg" className="max-sm:w-full" asChild>
              <Link href="/">Check a name free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="max-sm:w-full"
              asChild
            >
              <Link href="/product">See what you get</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
