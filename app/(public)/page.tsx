import type { Metadata } from "next"
import Hero from "@/components/landing/hero"
import Gallery from "@/components/landing/gallery"
import Answers from "@/components/landing/answers"
import Also from "@/components/landing/also"
import LogoRow from "@/components/landing/logo-row"
import CourtSection from "@/components/landing/court-section"
import PricingTeaser from "@/components/landing/pricing-teaser"
import FaqTeaser, { LANDING_FAQS } from "@/components/landing/faq-teaser"
import { JsonLd } from "@/components/app/json-ld"
import { homeJsonLd, pageMetadata, SITE_URL } from "@/lib/site"
import { getMeServer } from "@/lib/api-server"
import { loadFeatured } from "@/lib/landing-sheets"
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

export const metadata: Metadata = pageMetadata({
  title: "Name checker: is this name taken?",
  description:
    "Check any name against live .com registration, social handles, App Store apps, and what ChatGPT, Claude, and Perplexity already associate with it, all before you register. No name yet? We suggest names with a free .com. The first check on every name is free.",
  path: "/",
})

export default async function Page() {
  const [user, featured, docket] = await Promise.all([
    getMeServer().catch(() => null),
    loadFeatured(),
    loadDocket(3),
  ])
  const signedIn = Boolean(user)

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <JsonLd data={faqJsonLdData} />

      {/* The result first (logos), then a gallery of real sheets, what is
          checked, the idea test, the other places to use it, price, questions. */}
      <Hero logos={<LogoRow featured={featured} />} />
      <Gallery sheets={featured} />
      <Answers />
      <CourtSection cases={docket} className="bg-sidebar" />
      <Also />
      <PricingTeaser signedIn={signedIn} />
      <FaqTeaser />
    </>
  )
}
