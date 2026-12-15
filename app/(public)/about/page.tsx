import type { Metadata } from "next"
import Link from "next/link"
import { SectionHeader } from "@/components/public/section-header"
import {
  ChatGptGrowthChart,
  DisputeFilingsChart,
  DomainGrowthChart,
} from "@/components/about/charts"
import CountUp from "@/components/about/count-up"
import GsapReveal from "@/components/about/gsap-reveal"
import PrompterCta from "@/components/public/prompter-cta"
import ProductMap from "@/components/public/product-map"
import LetterField from "@/components/fields/letter-field"
import RegistryField from "@/components/fields/registry-field"
import { JsonLd } from "@/components/app/json-ld"
import { PRO_PRICE, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description:
    "Why we built UnclaimedbyAI: so anyone can find out in seconds whether a name is free everywhere, and whether the idea behind it is worth building.",
  path: "/about",
})

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about#about`,
  url: `${SITE_URL}/about`,
  name: `About ${SITE_NAME}`,
  description:
    "UnclaimedbyAI shows whether a name is free as a website address, a username and an app, what AI chatbots say about it, and tests the idea behind it in Idea Court.",
  mainEntity: {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
  },
}

const PRINCIPLES = [
  {
    index: "01",
    title: "Live results",
    body: "When we say a website address is free, it was free seconds ago, not as of last week.",
  },
  {
    index: "02",
    title: "Honest about limits",
    body: "When we are not sure, we say so instead of guessing. Confirm a username on the platform before you build on it.",
  },
  {
    index: "03",
    title: "Chatbots included",
    body: "We ask ChatGPT, Claude and Perplexity about every name. If one already links it to a company, you find out before you print the logo.",
  },
  {
    index: "04",
    title: "Free to start",
    body: `The first check on every name is free. Credits buy more and never expire. Pro is $${PRO_PRICE} a month and you can cancel from the billing page.`,
  },
]

function Chapter({
  kicker,
  title,
  accent,
  source,
  chart,
  reverse = false,
  tinted = false,
  children,
}: {
  kicker: string
  title: string
  accent?: string
  source: string
  chart: React.ReactNode
  reverse?: boolean
  tinted?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      className={cn("border-b px-4 py-20 md:py-28", tinted && "bg-sidebar")}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 md:gap-20">
        <GsapReveal className={cn("space-y-6", reverse && "md:order-2")}>
          <SectionHeader
            align="start"
            eyebrow={kicker}
            title={title}
            accent={accent}
          />
          <div className="max-w-prose space-y-4 text-base leading-7 sm:text-lg">
            {children}
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Source: {source}
          </p>
        </GsapReveal>
        <GsapReveal y={32} className={cn(reverse && "md:order-1")}>
          {chart}
        </GsapReveal>
      </div>
    </section>
  )
}

const NUMBERS = [
  {
    label: "Domains registered",
    value: 401.6,
    decimals: 1,
    suffix: "M",
    caption: "names already registered",
  },
  {
    label: "Name disputes, 2025",
    value: 6282,
    decimals: 0,
    suffix: "",
    caption: "cybersquatting cases at WIPO, a record",
  },
  {
    label: "ChatGPT users a week",
    value: 900,
    decimals: 0,
    suffix: "M",
    caption: "people who get its answers",
  },
]

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b px-4 pt-16 pb-14 md:pt-24">
        <RegistryField quiet />
        <div className="mx-auto max-w-7xl space-y-14">
          <SectionHeader
            as="h1"
            title="About us"
            lede={`${SITE_NAME} helps you find a name that is free everywhere, and test the idea behind it in Idea Court, in one place.`}
          />
          <div
            data-field-avoid
            className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-3"
          >
            {NUMBERS.map((number) => (
              <article
                key={number.label}
                data-reveal
                className="flex flex-col gap-3 bg-background p-6 sm:p-8"
              >
                <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
                  {number.label}
                </p>
                <p className="font-heading text-6xl leading-none tabular-nums sm:text-7xl">
                  <CountUp
                    value={number.value}
                    decimals={number.decimals}
                    suffix={number.suffix}
                  />
                </p>
                <p className="text-sm text-muted-foreground">
                  {number.caption}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The story */}
      <section className="border-b px-4 py-20 md:py-28">
        <GsapReveal className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader align="start" title="Why we built it." />
          </div>
          <div className="space-y-6 text-lg leading-8 sm:text-xl sm:leading-9">
            <p className="first-letter:float-left first-letter:me-3 first-letter:font-heading first-letter:text-7xl first-letter:leading-[0.85] first-letter:text-primary">
              We picked a name for our own project the hard way. We typed each
              idea into a domain site, a handle checker and a chatbot, one tab
              at a time.
            </p>
            <p className="text-muted-foreground">
              No tool told us whether a chatbot already linked the name to
              another company. Domain tools only knew domains and handle tools
              only knew handles.
            </p>
            <p className="text-muted-foreground">
              So we built one place that runs every check live. The first check
              is free, and credits or Pro are there when you need more.
            </p>
          </div>
        </GsapReveal>
      </section>

      <Chapter
        kicker="Domains"
        title="Good domains are running out."
        source="Verisign Domain Name Industry Brief, Q2 2026. Selected quarter-ends, all TLDs."
        chart={<DomainGrowthChart />}
      >
        <p>
          The internet passed{" "}
          <strong>400 million registered domain names</strong> in mid-2026, up
          8.1% in a year. Good two-word .coms ran out long ago.
        </p>
      </Chapter>

      <Chapter
        kicker="Disputes"
        title="People fight over names."
        source="WIPO Arbitration and Mediation Center, annual UDRP and ccTLD case filings."
        chart={<DisputeFilingsChart />}
        reverse
        tinted
      >
        <p>
          WIPO handled a record <strong>6,282 cases</strong> in 2025. Pick a
          name that is too close to someone else&apos;s and you could be one of
          them.
        </p>
      </Chapter>

      <Chapter
        kicker="Chatbots"
        title="Chatbots now answer for your name."
        source="OpenAI figures reported by TechCrunch, The Verge, CNBC, and Business Insider, Nov 2023 to Feb 2026."
        chart={<ChatGptGrowthChart />}
      >
        <p>
          <strong>900 million people</strong> use ChatGPT every week, four times
          as many as two years ago. Whatever it already links to your name, it
          tells all of them. A domain search can&apos;t show that, so we ask
          three chatbots the same question and show their answers.
        </p>
      </Chapter>

      {/* Principles */}
      <section className="border-b px-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader title="How we work." />
          <GsapReveal
            stagger={0.08}
            className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2"
          >
            {PRINCIPLES.map((principle) => (
              <article
                key={principle.index}
                data-reveal
                className="space-y-3 bg-background p-6 md:p-10"
              >
                <p className="font-heading text-5xl leading-none text-primary/40 italic">
                  {principle.index}
                </p>
                <h3 className="font-heading text-3xl">{principle.title}</h3>
                <p className="leading-7 text-muted-foreground">
                  {principle.body}
                </p>
              </article>
            ))}
          </GsapReveal>
        </div>
      </section>

      <ProductMap />

      {/* CTA */}
      <section className="relative isolate overflow-hidden px-4 py-20 md:py-28">
        <LetterField mode="claim" quiet fade="both" />
        <div className="mx-auto max-w-7xl space-y-10">
          <SectionHeader
            title="Check your name."
            lede="The first check is free. No card needed."
          />
          <div data-field-avoid>
            <PrompterCta />
          </div>
          <p
            data-field-avoid
            className="mx-auto w-fit text-sm text-muted-foreground sm:text-center"
          >
            Questions for us?{" "}
            <Link
              href="/contact"
              className="text-primary underline underline-offset-4"
            >
              Write in
            </Link>
            . We read every message.
          </p>
        </div>
      </section>
    </>
  )
}
