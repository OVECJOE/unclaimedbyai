import type { Metadata } from "next"
import Hero from "@/components/landing/hero"
import VerdictSpecimen from "@/components/landing/verdict-specimen"
import LandGrabs from "@/components/landing/land-grabs"
import Suite from "@/components/landing/suite"
import ReditabBanner from "@/components/landing/reditab-banner"
import LiveFeed from "@/components/landing/live-feed"
import PricingTeaser from "@/components/landing/pricing-teaser"
import FaqTeaser, { LANDING_FAQS } from "@/components/landing/faq-teaser"
import FinalCta from "@/components/landing/final-cta"
import BlogCarousel from "@/components/public/blog-carousel"
import { SectionHeader } from "@/components/public/section-header"
import GsapReveal from "@/components/about/gsap-reveal"
import { JsonLd } from "@/components/app/json-ld"
import { homeJsonLd, pageMetadata, SITE_URL } from "@/lib/site"
import { getMeServer } from "@/lib/api-server"
import { loadRealSpecimens } from "@/lib/landing-reports"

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
  const [user, specimens] = await Promise.all([
    getMeServer().catch(() => null),
    loadRealSpecimens(4),
  ])
  const signedIn = Boolean(user)

  // Real names from recent checks, hidden in the letter fields.
  const fieldNames = specimens.map((specimen) => specimen.name)

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <JsonLd data={faqJsonLdData} />

      {/* Order follows the visitor's questions, not a template: what
          is this (hero, with a real result), why does it matter, what
          exactly do I get, what else is there, is it real, what does it
          cost. The comparison with other tools lives in the questions. */}
      <ReditabBanner />
      <Hero names={fieldNames} />
      <LandGrabs />

      {specimens.length > 0 ? (
        <section className="border-b px-4 py-20 md:py-28">
          <div className="mx-auto max-w-7xl space-y-12">
            <SectionHeader
              eyebrow="One name, four answers"
              title="Four answers for every name."
              lede="Is the website address free? Are the usernames free? What do AI chatbots already say the name means? Is there already an app called that? These are names people checked here recently."
            />
            <GsapReveal y={32}>
              <VerdictSpecimen specimens={specimens} />
            </GsapReveal>
          </div>
        </section>
      ) : null}

      <Suite />
      <LiveFeed />

      <PricingTeaser signedIn={signedIn} />
      <BlogCarousel />
      <FaqTeaser />
      <FinalCta signedIn={signedIn} names={fieldNames} />
    </>
  )
}
