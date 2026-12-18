import type { Metadata } from "next"
import { JsonLd } from "@/components/app/json-ld"
import Also from "@/components/landing/also"
import ClosingCta from "@/components/landing/closing-cta"
import FaqTeaser, { LANDING_FAQS } from "@/components/landing/faq-teaser"
import FounderNote from "@/components/landing/founder-note"
import Hero from "@/components/landing/hero"
import {
  CheckSection,
  CourtLine,
  IdeaSection,
  PackSection,
} from "@/components/landing/home"
import Prices from "@/components/landing/prices"
import { SAMPLE } from "@/lib/landing-sample"
import { homeJsonLd, pageMetadata, SITE_URL } from "@/lib/site"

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

export const metadata: Metadata = pageMetadata({
  title: "Name checker: is this name taken?",
  description:
    "Check any name against live .com registration, social handles, App Store apps, and what ChatGPT, Claude, and Perplexity already associate with it, all before you register. No name yet? We suggest names with a free .com. The first check on every name is free.",
  path: "/",
})

// Static: the page makes no calls, so it is served from the edge as
// built. Every logo and answer on it is real output (lib/landing-sample).
export default function Page() {
  return (
    <>
      <JsonLd data={homeJsonLd} />
      <JsonLd data={faqJsonLdData} />

      {/* The box first, then the path a visitor takes: what a check
          answers, what an idea gives back, launching with the name. Then
          the other doors, who made it, price, questions, and the box. */}
      <Hero names={SAMPLE.names.map((name) => name.name)} />
      <CheckSection />
      <IdeaSection />
      <PackSection />
      <CourtLine />
      <Also />
      <FounderNote />
      <Prices />
      <FaqTeaser />
      <ClosingCta title="Find your name before someone else does." />
    </>
  )
}
