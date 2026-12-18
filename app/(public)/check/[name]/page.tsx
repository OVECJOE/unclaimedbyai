import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { cache } from "react"
import LiveCheck from "@/components/check/live-check"
import DirectCheckKickoff from "@/components/public/direct-check-kickoff"
import CopyPermalink from "@/components/public/copy-permalink"
import PrompterCta from "@/components/public/prompter-cta"
import CheckFaq from "@/components/public/check-faq"
import TelegramStrip from "@/components/public/telegram-strip"
import { JsonLd } from "@/components/app/json-ld"
import CheckPage from "@/components/check/check-page"
import { getDesign } from "@/lib/guest"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { answerLine, faqOf } from "@/lib/name-facts"
import ResultHero, { toTier } from "@/components/public/result-hero"
import LetterField from "@/components/fields/letter-field"
import PaymentFlag from "@/components/dashboard/payment-flag"
import ReportLeaderboard from "@/components/public/report-leaderboard"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  ApiError,
  getReport,
  type CheckReport,
  type SearchDetail,
} from "@/lib/api"
import {
  getCachedSearchHeader,
  getCachedSearchResultsPage,
} from "@/lib/dashboard-data"
import { apiServer, getMeServer } from "@/lib/api-server"
import { formatDateTime, nameToSlug, slugToName } from "@/lib/utils"
import { OG_PATH, SITE_NAME, SITE_URL } from "@/lib/site"

export const dynamic = "force-dynamic"

// The metadata and the page both ask for the same search; ask once.
// Asked with the visitor's cookies: a signed-in person's own check is not
// public, and asking without them came back "not found", which started a
// second check of a name they had just checked.
const lookup = cache((name: string) =>
  apiServer<SearchDetail>(
    `/api/v1/searches/by-query?q=${encodeURIComponent(name)}`
  )
)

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
      mark: candidate.mark ?? null,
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
  searchParams: Promise<{ s?: string; sid?: string; d?: string }>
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
  name,
}: {
  searchId: number
  sid: string | null
  name: string
}) {
  let header, data
  try {
    ;[header, data] = await Promise.all([
      getCachedSearchHeader(searchId, sid ?? undefined),
      getCachedSearchResultsPage(
        searchId,
        false,
        "overall-score-high-to-low",
        sid ?? undefined,
        undefined
      ),
    ])
  } catch (error) {
    // A live link from someone else's session (or one that ran out) is
    // not this visitor's to watch: they get the name's answer instead, or
    // a check of their own when it has none.
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      redirect(`/check/${nameToSlug(name)}`)
    }
    throw error
  }
  // Already done when the page was opened again: show the answer itself.
  const running =
    header.generation.status === "generating" || data.pending.length > 0
  if (!running && (await loadCheck(name)))
    redirect(`/check/${nameToSlug(name)}`)

  return (
    <LiveCheck
      key={`${searchId}-${sid ?? "session"}`}
      name={header.query || name}
      searchId={searchId}
      sid={sid ?? undefined}
      initialHeader={header}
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
      <LiveCheckView searchId={liveId} sid={query.sid ?? null} name={decoded} />
    )
  }

  // Phase two: someone already checked this name, show them the report.
  // Who is signed in is asked while the report loads, not after it.
  const signedIn = getMeServer().catch(() => null)
  const found = await loadCheck(decoded)
  if (found) {
    const { search, checked, star, report, uncheckedNames } = found
    const [user, shared] = await Promise.all([
      signedIn,
      // A visitor's logo, from the link they shared (?d=), for this name only.
      query.d
        ? getDesign(query.d)
            .then((found) =>
              found.name.toLowerCase() === star.name.toLowerCase()
                ? found
                : null
            )
            .catch(() => null)
        : Promise.resolve(null),
    ])
    const others = checked.filter((candidate) => candidate.id !== star.id)
    const tier = toTier(star.check.overall_risk_level)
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

        {/* A credit pack or Pro bought from here comes back here. */}
        <Suspense fallback={null}>
          <PaymentFlag />
        </Suspense>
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

        {report ? (
          <>
            <CheckPage
              name={star.name}
              report={report}
              design={star.mark}
              shared={shared}
              signedIn={!!user}
            />
            <CheckFaq name={star.name} items={faq} />
            <TelegramStrip name={star.name} report={report} />
          </>
        ) : (
          <ResultHero
            eyebrow={`Name check, ${formatDateTime(checkedAt)}`}
            title={
              <>
                Is{" "}
                <span className="text-primary">&ldquo;{star.name}&rdquo;</span>{" "}
                available?
              </>
            }
            answer={answer}
            score={star.check.overall_score}
            tier={tier}
            // No report to read: only the score is known.
            partial={false}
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
        )}

        <section className="px-4 pb-12 md:pb-16">
          <div className="mx-auto max-w-7xl space-y-10">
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
            <h2 className="font-heading text-4xl text-balance sm:text-5xl">
              Check a name of your own.
            </h2>
            <p className="text-muted-foreground">
              No account needed. Chatbot answers need a free account.
            </p>
            <PrompterCta />
          </div>
        </section>
      </>
    )
  }

  // Phase three: nobody has checked this name, so run the free first check.
  return <DirectCheckKickoff name={decoded} />
}
