import { Button } from "@/components/ui/button"
import { FaqItem, FaqList } from "@/components/ui/faq-list"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SectionHeader } from "@/components/public/section-header"
import PackPlan, { type PickerPack } from "@/components/pricing/pack-plan"
import RegistryField from "@/components/fields/registry-field"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { JsonLd } from "@/components/app/json-ld"
import AccountLink from "@/components/app/account-link"
import PaymentFlag from "@/components/dashboard/payment-flag"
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
  PACK_PRICE,
  PACK_PRICE_PRO,
  PLANS,
  SIGNUP_CREDITS,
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
    // Prices are the product's promise, so they are asked for again every
    // minute: a price change shows almost at once, and the page is still
    // rendered once a minute at most, not once a visit.
    const res = await fetch(`${base}/api/v1/packs`, {
      next: { revalidate: 60 },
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
  "do-i-get-a-logo",
  "what-is-the-brand-pack",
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
  description: `Checking a name is free. Pro is ${formatPrice(PRO_PRICE)} a month: ${PRO_LIMITS.max_searches} searches, ${PRO_TRIALS} Idea Court trials, ${PRO_LOGOS} new logos and a watchlist of ${PRO_WATCH_SLOTS} names. Or buy credits from ${formatPrice(CHEAPEST)}, which never expire.`,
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

const credits = (n: number) => `${n} ${n === 1 ? "credit" : "credits"}`

/** Every limit, once: what Free and Pro include, and what credits buy
 *  past them. A plain table answers "what do I get if I pay?" at a glance. */
const ROWS: { what: string; free: string; pro: string; extra: string }[] = [
  {
    what: "First check on any name",
    free: "Free",
    pro: "Free",
    extra: "Always free",
  },
  {
    what: "Searches: describe an idea, get checked names",
    free: `${FREE_SEARCHES} a month`,
    pro: `${PRO_LIMITS.max_searches} a month`,
    extra: `${credits(CREDIT_COSTS.search)} each`,
  },
  {
    what: "New rounds of names on a search",
    free: "2 free",
    pro: "2 free",
    extra: `${credits(CREDIT_COSTS.round)} each`,
  },
  {
    what: "Checks on the same name, to see what changed",
    free: "The first only",
    pro: `Up to ${PRO_LIMITS.max_checks_per_name}`,
    extra: `Re-check for ${credits(CREDIT_COSTS.recheck)}`,
  },
  {
    what: "Watch names and get an email when one is taken",
    free: "No",
    pro: `${PRO_WATCH_SLOTS} names`,
    extra: "Pro only",
  },
  {
    what: "New logos, past the one a name comes with",
    free: `${FREE_LOGOS} a month`,
    pro: `${PRO_LOGOS} a month`,
    extra: `${credits(CREDIT_COSTS.logo)} each`,
  },
  {
    what: "Brand pack: every file to launch a name",
    free: `$${PACK_PRICE} a name`,
    pro: `$${PACK_PRICE_PRO} a name`,
    extra: "Paid once, not with credits",
  },
  {
    what: "Idea Court hearing: who already builds your idea",
    free: "Free",
    pro: "Free",
    extra: "Always free",
  },
  {
    what: "Idea Court trials",
    free: `${FREE_TRIALS} a month`,
    pro: `${PRO_TRIALS} a month`,
    extra: `${credits(CREDIT_COSTS.trial)} each, +${CREDIT_COSTS.visitingJudge} for a visiting judge`,
  },
  {
    what: "What ChatGPT, Claude and Perplexity say",
    free: "Yes, with an account",
    pro: "Yes",
    extra: "Not needed",
  },
  {
    what: "Daily limit on checks",
    free: "Standard",
    pro: "Higher",
    extra: "Not needed",
  },
  {
    what: "Telegram bot and Chrome extension",
    free: "Yes",
    pro: "Yes",
    extra: "Not needed",
  },
]

const PROMISES = [
  { title: "No card to start", note: "Check names today." },
  { title: "Credits never expire", note: "Buy once, use them whenever." },
  {
    title: "Cancel Pro any time",
    note: "It stays active until the month ends.",
  },
]

export default async function PricingPage() {
  const packs = await loadPacks()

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

      {/* The answer, then three ways to pay for more */}
      <section className="relative isolate overflow-hidden border-b px-4 pt-16 pb-20 md:pt-24">
        <RegistryField quiet />
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader
            as="h1"
            title="Checking a name is free."
            lede={`Every name's first check costs nothing, and a free account starts with ${SIGNUP_CREDITS} credits. Pay only when you want more.`}
          />

          <div
            data-field-avoid
            className="grid grid-cols-1 gap-3 lg:grid-cols-3"
          >
            <article
              id="plan-free"
              className="flex min-w-0 flex-col gap-6 border bg-card p-6 sm:p-8"
            >
              <div className="space-y-3">
                <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                  Free
                </h2>
                <p className="font-heading text-6xl leading-none">$0</p>
                <p className="text-muted-foreground">
                  For finding out if a name has a chance.
                </p>
              </div>
              <p className="flex-1 text-sm">
                The first check on every name, {FREE_SEARCHES} searches a month,{" "}
                {FREE_LOGOS} new logos a month, and {SIGNUP_CREDITS} credits
                when you sign up.
              </p>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full"
              >
                <AccountLink
                  visitor={{ href: "/auth", label: "Start free" }}
                  account={{ href: "/dashboard", label: "Open your dashboard" }}
                />
              </Button>
            </article>

            <article
              id="plan-pro"
              className="flex min-w-0 flex-col gap-6 border border-primary bg-tint p-6 sm:p-8"
            >
              <div className="space-y-3">
                <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                  Pro
                </h2>
                <p className="font-heading text-6xl leading-none">
                  {formatPrice(PRO_PRICE)}
                  <span className="ms-2 font-sans text-base text-muted-foreground">
                    a month
                  </span>
                </p>
                <p className="text-muted-foreground">
                  For keeping watch while you build.
                </p>
              </div>
              <p className="flex-1 text-sm">
                {PRO_LIMITS.max_searches} searches a month, and we re-check{" "}
                {PRO_WATCH_SLOTS} of your names and email you the moment one is
                taken. Brand packs are ${PACK_PRICE_PRO} instead of $
                {PACK_PRICE}: buying one pack pays for the month.
              </p>
              <Button asChild size="lg" className="h-12 w-full">
                <AccountLink
                  visitor={{ href: "/auth", label: "Start with Pro" }}
                  account={{
                    href: "/dashboard/billing",
                    label: "Upgrade to Pro",
                  }}
                />
              </Button>
            </article>

            <article
              id="credits"
              className="flex min-w-0 scroll-mt-20 flex-col gap-6 border bg-card p-6 sm:p-8"
            >
              <PackPlan packs={pickerPacks} />
            </article>
          </div>

          <ul
            data-field-avoid
            className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-3"
          >
            {PROMISES.map((promise) => (
              <li key={promise.title}>
                <span className="font-medium">{promise.title}.</span>{" "}
                <span className="text-muted-foreground">{promise.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Every limit in one place */}
      <section
        id="compare"
        className="scroll-mt-20 border-b bg-sidebar px-4 py-20 md:py-28"
      >
        <div className="mx-auto max-w-7xl space-y-10">
          <SectionHeader
            title="What you get on each."
            lede="Your plan's monthly allowance is used first. Credits pay for anything past it, on either plan."
          />
          {/* Phones: each row is a block, all three answers side by side. */}
          <dl className="divide-y border bg-background sm:hidden">
            {ROWS.map((row) => (
              <div key={row.what} className="space-y-2 p-4">
                <dt className="font-medium">{row.what}</dt>
                <dd className="grid grid-cols-3 gap-3 text-sm">
                  <span>
                    <span className="block font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
                      Free
                    </span>
                    {row.free}
                  </span>
                  <span>
                    <span className="block font-mono text-[0.625rem] tracking-widest text-primary uppercase">
                      Pro
                    </span>
                    {row.pro}
                  </span>
                  <span>
                    <span className="block font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
                      Credits
                    </span>
                    <span className="text-muted-foreground">{row.extra}</span>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="hidden border bg-background sm:block">
            <Table className="min-w-[44rem]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[34%]">
                    <span className="sr-only">What</span>
                  </TableHead>
                  <TableHead>Free</TableHead>
                  <TableHead className="text-primary">
                    Pro, {formatPrice(PRO_PRICE)} a month
                  </TableHead>
                  <TableHead>With credits</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ROWS.map((row) => (
                  <TableRow key={row.what}>
                    <TableCell className="font-medium whitespace-normal">
                      {row.what}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      {row.free}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      {row.pro}
                    </TableCell>
                    <TableCell className="whitespace-normal text-muted-foreground">
                      {row.extra}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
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
