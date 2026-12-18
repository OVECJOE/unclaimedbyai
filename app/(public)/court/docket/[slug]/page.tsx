import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import CaseCard from "@/components/docket/case-card"
import { JsonLd } from "@/components/app/json-ld"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import CaseFile from "@/components/docket/case-file"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ApiError } from "@/lib/api"
import { apiPublic } from "@/lib/api-public"
import type { CourtCase, DocketEntry } from "@/lib/court"
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site"

// Rendered on the first visit, then kept: the page is the same for everyone.
// A minute, so a page its owner takes down is gone almost at once.
export const revalidate = 60
export const generateStaticParams = () => []

async function loadCase(slug: string): Promise<CourtCase | null> {
  try {
    return await apiPublic<CourtCase>(
      `/api/v1/courts/docket/${encodeURIComponent(slug)}`,
      60
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

function shorten(text: string, max: number): string {
  const one = text.replace(/\s+/g, " ").trim()
  return one.length > max ? `${one.slice(0, max - 1).trimEnd()}…` : one
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const found = await loadCase(slug).catch(() => null)
  if (!found) return { title: "A dismissed case" }
  return pageMetadata({
    title: `Idea Court: ${shorten(found.brief, 60)}`,
    description: `${shorten(found.brief, 120)} was cross-examined in Idea Court and the case was dismissed. Read who the court found, the questions answered and the verdict.`,
    path: `/court/docket/${slug}`,
  })
}

export default async function PublicCasePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const courtCase = await loadCase(slug)
  if (!courtCase) notFound()
  const others = await apiPublic<DocketEntry[]>("/api/v1/courts/docket", 60)
    .then((all) => all.filter((one) => one.slug !== slug).slice(0, 3))
    .catch(() => [] as DocketEntry[])
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/court/docket/${slug}#page`,
    url: `${SITE_URL}/court/docket/${slug}`,
    name: `Idea Court: ${shorten(courtCase.brief, 90)}`,
    description:
      "A startup idea tried in Idea Court and dismissed, published with its record by the owner.",
    about: shorten(courtCase.brief, 300),
    isPartOf: { "@id": `${SITE_URL}/court/docket#page` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  }
  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="border-b px-4 py-4">
        <div className="mx-auto max-w-7xl">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="text-primary">
                  Home
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/court/docket">The docket</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>A dismissed case</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>
      <CaseFile courtCase={courtCase} />
      {others.length > 0 ? (
        <section className="border-t bg-sidebar px-4 py-16 md:py-24">
          <div className="mx-auto max-w-7xl space-y-10">
            <SectionHeader
              align="start"
              title="More ideas that held up."
              lede="Other cases the court dismissed, published by their owners."
            />
            <div className="grid gap-3 md:grid-cols-3">
              {others.map((entry) => (
                <CaseCard key={entry.slug} entry={entry} />
              ))}
            </div>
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
                <Link href="/court/docket">The whole docket</Link>
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
