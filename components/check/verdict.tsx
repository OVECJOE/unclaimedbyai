"use client"

/**
 * The top of the check page: the answer to the one question asked, in a
 * sentence, with what was checked under it, and beside it the name already
 * drawn as a brand. When the name is someone else's, the space beside the
 * answer offers a way out instead: free names like it.
 */
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import BrandCard from "@/components/check/brand-card"
import type { Designs } from "@/components/check/use-designs"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import { appsSearched, type CheckView } from "@/lib/check-view"
import type { Design } from "@/lib/wordmark"

function ago(iso: string): string {
  const minutes = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  )
  if (minutes < 2) return "Checked just now"
  if (minutes < 60) return `Checked ${minutes} minutes ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Checked ${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.round(hours / 24)
  return `Checked ${days} day${days === 1 ? "" : "s"} ago`
}

function readouts(report: CheckReport) {
  const known = (rows: { status: string }[]) =>
    rows.filter((row) => row.status === "available" || row.status === "taken")
  const free = (rows: { status: string }[]) =>
    rows.filter((row) => row.status === "available").length
  const domains = known(report.domains)
  const socials = known(report.socials)
  const related = report.apps?.matches.filter((app) => app.related) ?? []
  return [
    {
      label: "Website addresses",
      value: `${free(domains)} of ${domains.length} free`,
      good: free(domains) > 0,
    },
    {
      label: "Usernames",
      value: socials.length
        ? `${free(socials)} of ${socials.length} free`
        : "No answer",
      good: free(socials) >= socials.length / 2,
    },
    {
      label: "App stores",
      value: related.length
        ? `${related.length} doing the same job`
        : appsSearched(report)
          ? "No look-alikes"
          : "Not checked",
      good: related.length === 0 && appsSearched(report),
    },
    {
      label: "AI chatbots",
      value:
        report.chatbots === "checked"
          ? report.ai.some((row) => (row.collision_confidence ?? 0) >= 30)
            ? "Tie it to someone"
            : "Know nothing of it"
          : "Not asked yet",
      good:
        report.chatbots === "checked" &&
        !report.ai.some((row) => (row.collision_confidence ?? 0) >= 30),
    },
  ]
}

export default function Verdict({
  name,
  report,
  view,
  design,
  designs,
}: {
  name: string
  report: CheckReport
  view: CheckView
  /** The name's own logo. */
  design: Design | null
  /** The visitor's own logos for it. */
  designs?: Designs
}) {
  const taken = view.standing === "taken"
  return (
    <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
        <div className="row-in space-y-8">
          <div className="space-y-5">
            <p className="text-sm">{ago(report.created_at)}</p>
            <h1 className="font-heading text-6xl leading-[0.95] tracking-tight break-words sm:text-7xl lg:text-8xl">
              {view.headline}
            </h1>
            <p className="max-w-xl text-xl text-pretty text-muted-foreground">
              {view.detail}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-4">
            {readouts(report).map((row) => (
              <div key={row.label} className="space-y-1">
                <dt className="text-sm">{row.label}</dt>
                <dd className="text-lg font-semibold">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 sm:flex-row">
            {taken ? (
              <Button asChild size="lg" className="max-sm:w-full">
                <Link
                  href={`/?mode=idea&brief=${encodeURIComponent(`Names like ${name}, but free`)}`}
                >
                  Find a free name like it
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    data-icon="inline-end"
                  />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="max-sm:w-full">
                  <a href="#claim">
                    Claim it now
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      data-icon="inline-end"
                    />
                  </a>
                </Button>
                {design || designs?.design ? (
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="max-sm:w-full"
                  >
                    <a href="#brand">See the brand</a>
                  </Button>
                ) : null}
              </>
            )}
          </div>
        </div>

        {taken ? (
          <div className="row-in space-y-5 border bg-card p-8 [animation-delay:120ms]">
            <p className="font-heading text-4xl leading-tight text-balance">
              Not this one. The next one can be.
            </p>
            <p className="text-pretty text-muted-foreground">
              Tell us what {name} was for and we come back with names that are
              free on the .com and the usernames, the best already with a logo.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/?mode=idea">Describe the idea instead</Link>
            </Button>
          </div>
        ) : (
          <BrandCard
            name={name}
            publicDesign={design}
            designs={designs}
            className="row-in [animation-delay:120ms]"
          />
        )}
      </div>
    </section>
  )
}
