import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense, cache } from "react"
import LiveSearch from "@/components/dashboard/live-search"
import { TableSkeleton } from "@/components/skeletons/shared"
import DirectCheckKickoff from "@/components/public/direct-check-kickoff"
import CopyPermalink from "@/components/public/copy-permalink"
import NewsletterStrip from "@/components/public/newsletter-strip"
import PrompterCta from "@/components/public/prompter-cta"
import CheckDetails from "@/components/public/check-details"
import CheckFaq from "@/components/public/check-faq"
import CheckGlance from "@/components/public/check-glance"
import TelegramStrip from "@/components/public/telegram-strip"
import { JsonLd } from "@/components/app/json-ld"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  answerLine,
  factsOf,
  faqOf,
  glanceOf,
  storyFrom,
} from "@/lib/name-facts"
import ResultHero, { toTier } from "@/components/public/result-hero"
import LetterField from "@/components/fields/letter-field"
import ReportLeaderboard from "@/components/public/report-leaderboard"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ApiError, getReport, searchByQuery, type CheckReport } from "@/lib/api"
import {
  getCachedSearchHeader,
  getCachedSearchResultsPage,
  getCachedSearchSummary,
} from "@/lib/dashboard-data"
import { getMeServer } from "@/lib/api-server"
import { formatDateTime, slugToName } from "@/lib/utils"
import { OG_PATH, SITE_NAME, SITE_URL } from "@/lib/site"

export const dynamic = "force-dynamic"

// The metadata and the page both ask for the same search; ask once.
const lookup = cache((name: string) => searchByQuery(name))

/** The name's latest check and its full report, or null when nobody has
 *  checked it yet. Shared by the metadata and the page. */
const loadCheck = cache(async (decoded: string) => {
  let search: Awaited<ReturnType<typeof lookup>> | null = null
  try {
    search = await lookup(decoded)
  } catch {
    return null
  }
  const entry = search.names.find(
    (candidate) => candidate.name.toLowerCase() === decoded.toLowerCase()
  )
  if (!entry?.latest_check) return null
  const checked = search.names
    .filter((candidate) => candidate.latest_check !== null)
    .map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      about: candidate.about,
      check: candidate.latest_check!,
    }))
    .sort((a, b) => b.check.overall_score - a.check.overall_score)
  const star = checked.find(
    (candidate) => candidate.name.toLowerCase() === decoded.toLowerCase()
  )!
  let report: CheckReport | null = null
  try {
    report = await getReport(star.check.public_id)
  } catch {
    report = null
  }
  return {
    search,
    checked,
    star,
    report,
    uncheckedNames: search.names
      .filter((candidate) => candidate.latest_check === null)
      .map((candidate) => candidate.name),
  }
})

type PageProps = {
  params: Promise<{ name: string }>
  searchParams: Promise<{ s?: string; sid?: string }>
}

const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { name } = await params
  const decoded = slugToName(name)
  // A name nobody has checked has nothing to index yet.
  const found = await loadCheck(decoded)
  const title = `Is "${decoded}" available? Domain, usernames and AI check`
  // The description is the answer itself, so a result shows it unopened.
  const description = found?.report
    ? clip(
        `${decoded}: ${answerLine(found.report)} Scored ${found.star.check.overall_score} out of 100. Checked ${formatDateTime(found.report.created_at)}.`,
        158
      )
    : `Live check of "${decoded}": is the .com free, which usernames are open, and what chatbots already know.`
  return {
    title,
    description,
    alternates: { canonical: `/check/${name}` },
    robots: found ? undefined : { index: false },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/check/${name}`,
      type: "website",
      images: [OG_PATH],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_PATH],
    },
  }
}

async function LiveCheckView({
  searchId,
  sid,
}: {
  searchId: number
  sid: string | null
}) {
  let header, summary, data
  try {
    ;[header, summary, data] = await Promise.all([
      getCachedSearchHeader(searchId, sid ?? undefined),
      getCachedSearchSummary(searchId, sid ?? undefined),
      getCachedSearchResultsPage(
        searchId,
        false,
        "overall-score-high-to-low",
        sid ?? undefined,
        undefined
      ),
    ])
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  return (
    <LiveSearch
      key={`${searchId}-${sid ?? "session"}`}
      searchId={searchId}
      sid={sid ?? undefined}
      availableOnly={false}
      sort="overall-score-high-to-low"
      homeHref="/"
      homeLabel="Home"
      initialHeader={header}
      initialSummary={summary}
      initialItems={data.items}
      initialPending={data.pending}
    />
  )
}

export default async function CheckNamePage({
  params,
  searchParams,
}: PageProps) {
  const { name } = await params
  const decoded = slugToName(name)
  if (!decoded) notFound()
  const query = await searchParams

  // Phase one: this browser just started the check, so stream it live.
  // A signed-in caller carries no sid — the session cookie resolves
  // their own search server-side — so the id alone is enough here;
  // without this, a fresh check fell through to the kickoff and ran a
  // second time under a second search.
  const liveId = Number.parseInt(query.s ?? "", 10)
  if (query.s && Number.isInteger(liveId)) {
    return (
      <section className="px-4 py-10">
        <div className="mx-auto max-w-7xl">
          <Suspense fallback={<TableSkeleton />}>
            <LiveCheckView searchId={liveId} sid={query.sid ?? null} />
          </Suspense>
        </div>
      </section>
    )
  }

  // Phase two: someone already checked this name, show them the report.
  // Who is signed in is asked while the report loads, not after it.
  const signedIn = getMeServer().catch(() => null)
  const found = await loadCheck(decoded)
  if (found) {
    const { search, checked, star, report, uncheckedNames } = found
    const user = await signedIn
    const others = checked.filter((candidate) => candidate.id !== star.id)
    const tier = toTier(star.check.overall_risk_level)
    // Only a name worth keeping is worth watching.
    const worthWatching = tier === "Excellent" || tier === "Good"
    const answer = report
      ? answerLine(report)
      : `It scored ${star.check.overall_score} out of 100 across domains and social usernames.`
    const checkedAt = report?.created_at ?? search.created_at
    const url = `${SITE_URL}/check/${name}`
    const faq = report
      ? faqOf(
          star.name,
          star.check.overall_score,
          tier,
          report,
          formatDateTime(checkedAt).split(",")[0]
        )
      : []
    const pageTitle = `Is "${star.name}" available? Domain, usernames and AI check`

    return (
      <>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": `${url}#page`,
                url,
                name: pageTitle,
                description: answer,
                inLanguage: "en",
                dateModified: checkedAt,
                isPartOf: { "@id": `${SITE_URL}/#website` },
                breadcrumb: { "@id": `${url}#crumbs` },
                about: { "@type": "Thing", name: star.name },
                ...(faq.length ? { mainEntity: { "@id": `${url}#faq` } } : {}),
              },
              {
                "@type": "BreadcrumbList",
                "@id": `${url}#crumbs`,
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: SITE_NAME,
                    item: SITE_URL,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: `Check ${star.name}`,
                    item: url,
                  },
                ],
              },
              ...(faq.length
                ? [
                    {
                      "@type": "FAQPage",
                      "@id": `${url}#faq`,
                      mainEntity: faq.map((item) => ({
                        "@type": "Question",
                        name: item.q,
                        acceptedAnswer: { "@type": "Answer", text: item.a },
                      })),
                    },
                  ]
                : []),
            ],
          }}
        />

        <div className="px-4 pt-4">
          <Breadcrumb className="mx-auto max-w-7xl">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Check {star.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <ResultHero
          eyebrow={`Name check, ${formatDateTime(checkedAt)}`}
          title={
            <>
              Is <span className="text-primary">&ldquo;{star.name}&rdquo;</span>{" "}
              available?
            </>
          }
          answer={answer}
          score={star.check.overall_score}
          tier={tier}
          partial={!!report && report.chatbots !== "checked"}
          actions={
            <>
              <Button size="lg" asChild>
                <Link href="#check-yours">Check your own name</Link>
              </Button>
              <span className="flex w-32">
                <CopyPermalink
                  name={decoded}
                  size="default"
                  variant="outline"
                />
              </span>
            </>
          }
        />

        {report ? (
          <>
            <CheckGlance name={star.name} rows={glanceOf(report)} />
            <section className="px-4">
              <div className="mx-auto max-w-7xl">
                <CheckDetails
                  story={storyFrom(star.name, star.check.overall_score, report)}
                  free={factsOf(report).freeDomains}
                />
              </div>
            </section>
            <CheckFaq name={star.name} items={faq} />
            <TelegramStrip name={star.name} report={report} />
          </>
        ) : null}

        <section className="px-4 pb-12 md:pb-16">
          <div className="mx-auto max-w-7xl space-y-10">
            {worthWatching ? (
              <div className="flex flex-wrap items-center justify-between gap-4 border bg-card p-5">
                <div className="max-w-xl space-y-1">
                  <p className="font-heading text-xl">
                    Want to know if {star.name} gets taken?
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user
                      ? `Add it to your watchlist. We recheck its domains and handles every few hours and email you the moment something changes. The watchlist comes with Pro.`
                      : `Sign in to watch it. We recheck its domains and handles every few hours and email you the moment something changes. The watchlist comes with Pro.`}
                  </p>
                </div>
                <Button variant="outline" asChild>
                  <Link href={user ? "/dashboard/watchlist" : "/auth"}>
                    {user ? "Open your watchlist" : "Sign in to watch it"}
                  </Link>
                </Button>
              </div>
            ) : null}

            {others.length > 0 ? (
              <div className="space-y-4">
                <ReportLeaderboard
                  entries={checked}
                  uncheckedNames={uncheckedNames}
                  highlight={decoded}
                />
              </div>
            ) : null}
          </div>
        </section>

        <section
          id="check-yours"
          className="relative isolate scroll-mt-16 overflow-hidden border-t bg-primary/5 px-4 py-16 md:py-24"
        >
          <LetterField mode="claim" quiet fade="both" />
          <div className="mx-auto max-w-7xl space-y-5 sm:text-center">
            <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
              Your turn
            </p>
            <h2 className="font-heading text-4xl text-balance sm:text-5xl">
              Check a name of your own.
            </h2>
            <p className="text-muted-foreground">
              Type a name and we&apos;ll run the same checks right here. No
              account needed. Chatbot answers open with a free account.
            </p>
            <PrompterCta />
          </div>
        </section>
        <NewsletterStrip source="result" />
      </>
    )
  }

  // Phase three: nobody has checked this name, so run the free first check.
  return (
    <section className="px-4 py-16 md:py-24">
      <DirectCheckKickoff name={decoded} />
    </section>
  )
}
