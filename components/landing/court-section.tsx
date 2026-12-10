import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import {
  COUNT_TITLES,
  VERDICT_MEANING,
  VERDICT_WORDS,
} from "@/components/court/labels"
import type { DocketEntry } from "@/lib/court"
import { cn } from "@/lib/utils"
import { FREE_TRIALS } from "@/lib/site"

/** The three charges every idea answers, as the question a founder asks. */
const CHARGES = [
  { count: 1, ask: "Is someone already selling this?" },
  { count: 2, ask: "Has anyone asked for it, or paid for something close?" },
  { count: 3, ask: "Is there a buyer with a budget?" },
]

const TONE: Record<string, string> = {
  guilty: "border-destructive text-destructive",
  not_proven: "border-foreground/30 text-muted-foreground",
  dismissed: "border-primary text-primary",
}

/**
 * Idea Court on the public pages: the idea gets cross-examined before it
 * gets a name. Everything shown is the product's own: the three charges,
 * the three verdicts, and the cases people chose to publish.
 */
export default function CourtSection({
  cases,
  className,
  id,
}: {
  cases: DocketEntry[]
  className?: string
  id?: string
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-32 border-b px-4 py-20 md:py-28", className)}
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="space-y-8">
            <SectionHeader
              align="start"
              eyebrow="Idea Court"
              title="A great name can't save"
              accent="a weak idea."
              lede="Before you spend a week on the name, find out if the idea survives. The clerk looks up who already builds it, free. Then a prosecutor asks you the hard questions, and a jury gives a verdict, with what to do next."
            />
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="max-sm:w-full" asChild>
                <Link href="/dashboard/court/new">Put your idea on trial</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="max-sm:w-full"
                asChild
              >
                <Link href="/court/docket">Read dismissed cases</Link>
              </Button>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              The hearing is always free. A free account includes {FREE_TRIALS}{" "}
              full trials a month.
            </p>
          </div>

          <GsapReveal stagger={0.08} className="space-y-6">
            <ol className="divide-y border bg-card">
              {CHARGES.map((charge) => (
                <li
                  key={charge.count}
                  data-reveal
                  className="flex items-start gap-5 p-5 sm:p-6"
                >
                  <span className="w-10 shrink-0 font-heading text-5xl leading-none text-primary">
                    {charge.count}
                  </span>
                  <span className="space-y-1">
                    <span className="block font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                      {COUNT_TITLES[charge.count]}
                    </span>
                    <span className="block font-heading text-2xl leading-snug">
                      {charge.ask}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <ul
              data-reveal
              className="grid gap-px border bg-border sm:grid-cols-3"
            >
              {(["guilty", "not_proven", "dismissed"] as const).map((kind) => (
                <li key={kind} className="space-y-2 bg-background p-4">
                  <span
                    className={cn(
                      "inline-block border px-2 py-0.5 font-mono text-[0.625rem] font-semibold tracking-widest uppercase",
                      TONE[kind]
                    )}
                  >
                    {VERDICT_WORDS[kind]}
                  </span>
                  <p className="text-sm text-muted-foreground">
                    {VERDICT_MEANING[kind]}
                  </p>
                </li>
              ))}
            </ul>
          </GsapReveal>
        </div>

        {cases.length > 0 ? (
          <div className="space-y-5 border-t pt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-heading text-3xl">
                Ideas the court dismissed
              </h3>
              <Link
                href="/court/docket"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
              >
                All published cases
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </Link>
            </div>
            <ul className="divide-y border md:flex md:divide-x md:divide-y-0">
              {cases.map((one) => (
                <li key={one.slug} className="bg-background md:flex-1">
                  <Link
                    href={`/court/docket/${one.slug}`}
                    className="flex h-full flex-col gap-3 p-5 transition-colors hover:bg-secondary/40"
                  >
                    <span className="line-clamp-4 font-heading text-xl leading-snug">
                      {one.brief}
                    </span>
                    {one.note ? (
                      <span className="mt-auto line-clamp-2 text-sm text-muted-foreground">
                        {one.note}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
