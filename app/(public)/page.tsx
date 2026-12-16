import type { Metadata } from "next"
import Hero from "@/components/landing/hero"
import BrandBoard from "@/components/landing/brand-board"
import Also from "@/components/landing/also"
import CourtSection from "@/components/landing/court-section"
import PricingTeaser from "@/components/landing/pricing-teaser"
import FaqTeaser, { LANDING_FAQS } from "@/components/landing/faq-teaser"
import ClosingCta from "@/components/landing/closing-cta"
import FounderNote from "@/components/landing/founder-note"
import CheckDemo from "@/components/product/check-demo"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { JsonLd } from "@/components/app/json-ld"
import { homeJsonLd, pageMetadata, SITE_URL } from "@/lib/site"
import { getMeServer } from "@/lib/api-server"
import { loadRow } from "@/lib/landing-sheets"
import { loadDocket } from "@/lib/landing-court"

// The schema mirrors what the page shows: the six landing questions,
// not the product page's full set.
const faqJsonLdData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  mainEntity: LANDING_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
}

const CHECKED = [
  {
    title: "Website addresses",
    body: ".com, .ai, .io and .co, checked live.",
  },
  {
    title: "Usernames",
    body: "X, Instagram, TikTok, GitHub and YouTube.",
  },
  {
    title: "Apps",
    body: "The same name, or one close enough to confuse, on the App Store.",
  },
  {
    title: "What chatbots say",
    body: "Whether ChatGPT, Claude or Perplexity already tie it to someone.",
  },
]

export const metadata: Metadata = pageMetadata({
  title: "Name checker: is this name taken?",
  description:
    "Check any name against live .com registration, social handles, App Store apps, and what ChatGPT, Claude, and Perplexity already associate with it, all before you register. No name yet? We suggest names with a free .com. The first check on every name is free.",
  path: "/",
})

export default async function Page() {
  const [user, row, docket] = await Promise.all([
    getMeServer().catch(() => null),
    loadRow(),
    loadDocket(3),
  ])
  const signedIn = Boolean(user)

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <JsonLd data={faqJsonLdData} />

      {/* The promise, then proof of it: what one check returns, real ones
          when there are any. Then the logo, the idea test, the other places
          to use it, price, questions, and the box again. */}
      <Hero names={row.map((sheet) => sheet.name)} />
      <section className="border-b bg-sidebar px-4 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="space-y-8">
            <SectionHeader
              align="start"
              title="Know it is free before you fall for it."
              lede="One check, about a minute, and every answer in one place, with a score out of 100."
            />
            <dl className="grid grid-cols-2 gap-px border bg-border">
              {CHECKED.map((item) => (
                <div
                  key={item.title}
                  className="space-y-1 bg-background p-4 sm:p-5"
                >
                  <dt className="font-heading text-lg sm:text-xl">
                    {item.title}
                  </dt>
                  <dd className="text-sm text-muted-foreground">{item.body}</dd>
                </div>
              ))}
            </dl>
            <Button
              size="lg"
              variant="outline"
              className="bg-background max-sm:w-full"
              asChild
            >
              <Link href="/product">See everything a check covers</Link>
            </Button>
          </div>
          <CheckDemo />
        </div>
      </section>
      <BrandBoard sheets={row} />
      <CourtSection cases={docket} className="bg-sidebar" />
      <Also />
      <FounderNote />
      <PricingTeaser signedIn={signedIn} />
      <FaqTeaser />
      <ClosingCta title="Find your name before someone else does." />
    </>
  )
}
