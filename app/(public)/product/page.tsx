import Link from "next/link"
import { FaqItem, FaqList } from "@/components/ui/faq-list"
import PrompterCta from "@/components/public/prompter-cta"
import LetterField from "@/components/fields/letter-field"
import CompareTable from "@/components/public/compare-table"
import { SectionHeader } from "@/components/public/section-header"
import VerdictSpecimen from "@/components/landing/verdict-specimen"
import GsapReveal from "@/components/about/gsap-reveal"
import type { Metadata } from "next"
import { JsonLd } from "@/components/app/json-ld"
import { SITE_NAME, SITE_URL, offersJsonLd, pageMetadata } from "@/lib/site"
import { loadRealSpecimens } from "@/lib/landing-reports"
import ChapterBar from "@/components/public/chapter-bar"
import { loadDocket } from "@/lib/landing-court"
import CourtSection from "@/components/landing/court-section"
import { FAQS } from "./constants"
import BrandBoard from "@/components/landing/brand-board"
import Also from "@/components/landing/also"
import PricingTeaser from "@/components/landing/pricing-teaser"
import CheckDemo from "@/components/product/check-demo"
import {
  AlertCard,
  AppMatches,
  ChatAnswers,
  DomainTiles,
  IdeaToNames,
  UsernameList,
} from "@/components/product/visuals"
import { Button } from "@/components/ui/button"
import { getMeServer } from "@/lib/api-server"
import { loadRow } from "@/lib/landing-sheets"

export const metadata: Metadata = pageMetadata({
  title: "Find a name that is free, then test the idea",
  description:
    "Check a name's website addresses, usernames and app names, see what ChatGPT, Claude and Perplexity already say about it, get names from your idea, a logo, and an honest verdict on the idea itself.",
  path: "/product",
})

const productJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/product#app`,
      name: `${SITE_NAME} name checker`,
      url: `${SITE_URL}/product`,
      description:
        "Find a name that is free: website addresses, usernames, app names and what AI chatbots already say about it. Get names from your idea, a logo, and a verdict on the idea.",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Name checker",
      operatingSystem: "Web",
      inLanguage: "en",
      featureList: [
        "Website address check across .com, .ai, .io and .co",
        "Username check on X, Instagram, TikTok, GitHub and YouTube",
        "App Store search for the same or a look-alike name",
        "What ChatGPT, Claude and Perplexity already say about a name",
        "Name ideas from a description of your idea",
        "Logo and brand kit",
        "Idea Court: a verdict on the idea before you build it",
        "Watchlist emails when a name gets taken",
      ],
      offers: offersJsonLd,
      provider: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/product#faq`,
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/product#breadcrumb`,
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
          name: "Product",
          item: {
            "@type": "WebPage",
            "@id": `${SITE_URL}/product`,
            name: "Product",
            url: `${SITE_URL}/product`,
          },
        },
      ],
    },
  ],
}

function Feature({
  id,
  title,
  accent,
  reverse = false,
  visual,
  children,
}: {
  id: string
  title: string
  accent?: string
  reverse?: boolean
  visual: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <article
      id={id}
      className="grid scroll-mt-32 items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24"
    >
      <GsapReveal className={reverse ? "space-y-5 md:order-2" : "space-y-5"}>
        <SectionHeader align="start" title={title} accent={accent} />
        <div className="max-w-prose space-y-4 text-base leading-7 text-muted-foreground sm:text-lg">
          {children}
        </div>
      </GsapReveal>
      <div className={reverse ? "md:order-1" : undefined}>{visual}</div>
    </article>
  )
}

const CHAPTERS = [
  { id: "names", label: "Names" },
  { id: "websites", label: "Websites" },
  { id: "usernames", label: "Usernames" },
  { id: "chatbots", label: "Chatbots" },
  { id: "apps", label: "Apps" },
  { id: "logos", label: "Logos" },
  { id: "court", label: "Idea Court" },
  { id: "alerts", label: "Alerts" },
  { id: "extension", label: "Everywhere" },
  { id: "faq", label: "Questions" },
]

export default async function ProductPage() {
  const [user, row, specimens, docket] = await Promise.all([
    getMeServer().catch(() => null),
    loadRow(),
    loadRealSpecimens(4),
    loadDocket(3),
  ])
  return (
    <>
      <JsonLd data={productJsonLd} />

      {/* Hero: the promise, and the product doing it */}
      <section className="relative isolate overflow-hidden border-b px-4 py-16 md:py-24">
        <LetterField quiet />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div data-field-avoid className="space-y-8">
            <SectionHeader
              as="h1"
              align="start"
              title={
                <>
                  {/* The screen-reader prefix gives the heading the brand and
                      category that crawlers and assistive tech key on. */}
                  <span className="sr-only">
                    UnclaimedbyAI, the name checker:{" "}
                  </span>
                  Find a name nobody has taken.
                </>
              }
              lede="Type any name and see in seconds whether the website, the usernames and the app names are free, and what AI chatbots already say about it. No name yet? Describe your idea and get names that are ready to use."
            />
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="max-sm:w-full" asChild>
                <Link href="/">Check a name free</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-background max-sm:w-full"
                asChild
              >
                <Link href="#websites">See what you get</Link>
              </Button>
            </div>
          </div>
          <CheckDemo />
        </div>
      </section>

      <ChapterBar chapters={CHAPTERS} />

      {/* What a check tells you, one answer at a time */}
      <section className="border-b px-4">
        <div className="mx-auto max-w-7xl divide-y">
          <Feature
            id="names"
            title="No name yet? Describe your idea."
            visual={<IdeaToNames />}
          >
            <p>
              Say what you are building in a sentence or two. You get up to
              twelve names back, each one already checked, so every name you see
              has a .com you can register.
            </p>
            <p>
              Not feeling them? Ask for another round and say what to change.
            </p>
          </Feature>

          <Feature
            id="websites"
            title="See which website addresses are free."
            reverse
            visual={<DomainTiles />}
          >
            <p>
              .com, .ai, .io and .co, checked the moment you ask. When one shows
              as free, it is free right now, not a week ago.
            </p>
            <p>Found the one you want? Register it in a click.</p>
          </Feature>

          <Feature
            id="usernames"
            title="Get the same username everywhere."
            visual={<UsernameList />}
          >
            <p>
              A name only works if people can find you under it. See at a glance
              whether it is free on X, Instagram, TikTok, GitHub and YouTube.
            </p>
            <p>Sign in free to include Instagram and TikTok.</p>
          </Feature>

          <Feature
            id="chatbots"
            title="Find out what AI already says about it."
            reverse
            visual={<ChatAnswers />}
          >
            <p>
              More people now ask ChatGPT, Claude and Perplexity what to use. If
              they already link your name to another business, your customers
              can end up there instead.
            </p>
            <p>
              We ask all three about your name and show you every answer, so you
              know before you commit.
            </p>
          </Feature>

          <Feature
            id="apps"
            title="Don't launch into a look-alike."
            visual={<AppMatches />}
          >
            <p>
              We search the App Store for apps with your name, or one close
              enough to be confused with it, so you hear about it now and not
              from a customer.
            </p>
          </Feature>
        </div>
      </section>

      {/* The whole report, only when there are real checks to show */}
      {specimens.length > 0 ? (
        <section className="border-b bg-sidebar px-4 py-20 md:py-28">
          <div className="mx-auto max-w-7xl space-y-12">
            <SectionHeader
              title="Every name gets a score out of 100."
              lede="Websites, usernames, apps and chatbots roll up into one number, so you can rank your shortlist at a glance. Every line links to its proof."
            />
            <VerdictSpecimen specimens={specimens} />
          </div>
        </section>
      ) : null}

      <span id="logos" className="block scroll-mt-32" />
      <BrandBoard sheets={row} />

      {/* Idea Court: the idea, before the name */}
      <CourtSection id="court" cases={docket} className="bg-sidebar" />

      <section className="border-b px-4">
        <div className="mx-auto max-w-7xl">
          <Feature
            id="alerts"
            title="Get told the moment a name is taken."
            visual={<AlertCard />}
          >
            <p>
              Still deciding between a few names? Put them on your watchlist. If
              a website address or username gets registered, you get an email
              the same day.
            </p>
            <p>Included with Pro.</p>
          </Feature>
        </div>
      </section>

      <Also />

      {/* Comparison */}
      <section className="border-b px-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader
            title="How we compare."
            lede="Next to free name generators, a plain domain search and a trademark search."
          />
          <CompareTable />
        </div>
      </section>

      <PricingTeaser signedIn={Boolean(user)} />

      {/* Frequently asked questions */}
      <section id="faq" className="scroll-mt-20 border-b px-4 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader align="start" title="Common questions." />
          </div>
          <FaqList className="border-t">
            {FAQS.map((faq) => (
              <FaqItem
                key={faq.id}
                question={faq.question}
                open={
                  faq.id === "what-does-unclaimedbyai-check-when-i-enter-a-name"
                }
              >
                {faq.answer}
              </FaqItem>
            ))}
          </FaqList>
        </div>
      </section>

      {/* Prompt the visitor to check */}
      <section className="relative isolate overflow-hidden px-4 py-20 md:py-28">
        <LetterField mode="claim" quiet fade="both" />
        <div className="mx-auto max-w-7xl space-y-10">
          <SectionHeader
            title="Check your name."
            lede="It takes under a minute and the first check is free."
          />
          <div data-field-avoid>
            <PrompterCta />
          </div>
        </div>
      </section>
    </>
  )
}
