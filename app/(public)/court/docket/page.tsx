import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import GsapReveal from "@/components/about/gsap-reveal"
import LetterField from "@/components/fields/letter-field"
import DocketBrowser from "@/components/docket/browser"
import { JsonLd } from "@/components/app/json-ld"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import { COUNT_TITLES } from "@/components/court/labels"
import { apiServer } from "@/lib/api-server"
import type { DocketEntry } from "@/lib/court"
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site"

export const dynamic = "force-dynamic"

export const metadata: Metadata = pageMetadata({
  title: "The docket: ideas that held up in court",
  description:
    "Real startup ideas cross-examined in Idea Court: who already sells it, has anyone asked for it, is there money. Every case here was dismissed, and the owner published the full record.",
  path: "/court/docket",
})

const CHARGES = [
  {
    count: 1,
    ask: "Is someone already selling this?",
    held: "The court looks for rivals and finds none that close the door.",
  },
  {
    count: 2,
    ask: "Has anyone asked for it?",
    held: "People are asking for it, or paying for something close.",
  },
  {
    count: 3,
    ask: "Is there money in it?",
    held: "A buyer with a budget exists, so the idea can earn.",
  },
]

export default async function DocketPage() {
  const entries = await apiServer<DocketEntry[]>("/api/v1/courts/docket").catch(
    () => [] as DocketEntry[]
  )

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/court/docket#page`,
    url: `${SITE_URL}/court/docket`,
    name: "The Idea Court docket",
    description:
      "Startup ideas that were tried in Idea Court and dismissed, each published with its record by the owner.",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: entries.length,
      itemListElement: entries.slice(0, 20).map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/court/docket/${entry.slug}`,
        name: entry.brief.slice(0, 110),
      })),
    },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  }

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* The promise, and the court as it looks */}
      <section className="relative isolate overflow-hidden border-b px-4 py-16 md:py-24">
        <LetterField quiet />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div data-field-avoid className="space-y-8">
            <SectionHeader
              as="h1"
              align="start"
              title="Ideas that held up in court."
              lede="Idea Court cross-examines an idea the way a hard-nosed investor would. Every case here was dismissed: the court went looking for a reason to stop, and could not find one. Each owner chose to publish the record."
            />
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="max-sm:w-full" asChild>
                <Link href="/dashboard/court/new">Put your idea on trial</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-background max-sm:w-full"
                asChild
              >
                <Link href="#cases">Read the cases</Link>
              </Button>
            </div>
            <dl className="grid max-w-md grid-cols-3 gap-px border bg-border">
              {[
                [String(entries.length), "cases published"],
                ["3", "charges tested"],
                ["1", "verdict here"],
              ].map(([value, label]) => (
                <div key={label} className="space-y-1 bg-background p-4">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-heading text-5xl leading-none text-primary tabular-nums">
                    {value}
                  </dd>
                  <dd className="text-xs text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Image
            src="/landing/court-verdict.jpg"
            alt="Idea Court: the judge reads the verdict, with the competitors and the three counts listed beside it."
            width={1290}
            height={1007}
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="h-auto w-full border shadow-xl shadow-primary/20"
          />
        </div>
      </section>

      {/* The cases */}
      <section id="cases" className="scroll-mt-24 border-b px-4 py-16 md:py-24">
        <div className="mx-auto max-w-7xl space-y-10">
          <SectionHeader
            align="start"
            title="Read the record."
            lede="Open a case to see who the court found, the questions the owner answered and how the jury ruled."
          />
          {entries.length === 0 ? (
            <div className="space-y-5 border bg-card p-8 sm:p-12">
              <p className="font-heading text-3xl">
                The first case is yours to publish.
              </p>
              <p className="max-w-xl text-muted-foreground">
                When an idea is dismissed, its owner can put the record here.
                None has been published yet.
              </p>
              <Button size="lg" className="max-sm:w-full" asChild>
                <Link href="/dashboard/court/new">Put your idea on trial</Link>
              </Button>
            </div>
          ) : (
            <DocketBrowser entries={entries} />
          )}
        </div>
      </section>

      {/* What dismissed means */}
      <section className="border-b bg-sidebar px-4 py-16 md:py-24">
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader
            title="What “dismissed” means."
            lede="Every idea faces three charges. A dismissed case is one where none of them stuck."
          />
          <GsapReveal stagger={0.1} className="grid gap-3 md:grid-cols-3">
            {CHARGES.map((charge) => (
              <article
                key={charge.count}
                data-reveal
                className="flex flex-col gap-4 border bg-background p-6 sm:p-8"
              >
                <span className="font-heading text-7xl leading-none text-primary">
                  {charge.count}
                </span>
                <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                  {COUNT_TITLES[charge.count]}
                </p>
                <p className="font-heading text-2xl leading-snug">
                  {charge.ask}
                </p>
                <p className="text-muted-foreground">{charge.held}</p>
              </article>
            ))}
          </GsapReveal>
        </div>
      </section>

      {/* The invitation */}
      <section className="px-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl space-y-8 sm:text-center">
          <SectionHeader
            title="Is your idea next?"
            lede="The hearing, where the court finds who already builds it, is free. Put the idea on trial when you are ready for a verdict."
          />
          <div className="flex flex-wrap gap-3 sm:justify-center">
            <Button size="lg" className="max-sm:w-full" asChild>
              <Link href="/dashboard/court/new">Put your idea on trial</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="max-sm:w-full"
              asChild
            >
              <Link href="/pricing">See what a trial costs</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
