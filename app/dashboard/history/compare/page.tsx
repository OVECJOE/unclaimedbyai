import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import DashboardPageHeader from "@/components/dashboard/page-header"
import { TierBadge } from "@/components/tier-badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  ApiError,
  type SearchHeader,
  type SearchResultsPayload,
  type SearchSummaryPayload,
} from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import { toTier } from "@/lib/result-mappers"
import { formatDateTime } from "@/lib/utils"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Compare searches" }

type Column = {
  header: SearchHeader
  summary: SearchSummaryPayload
  top: SearchResultsPayload["items"]
}

const LABEL =
  "text-xs font-semibold tracking-widest text-muted-foreground uppercase"

export default async function CompareSearchesPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>
}) {
  const { ids } = await searchParams
  const list = [
    ...new Set(
      (ids ?? "")
        .split(",")
        .map((item) => Number.parseInt(item, 10))
        .filter((item) => Number.isInteger(item) && item > 0)
    ),
  ].slice(0, 4)
  if (list.length < 2) notFound()

  let columns: Column[]
  try {
    columns = await Promise.all(
      list.map(async (id) => {
        const [header, summary, results] = await Promise.all([
          apiServer<SearchHeader>(`/api/v1/searches/${id}/header`),
          apiServer<SearchSummaryPayload>(`/api/v1/searches/${id}/summary`),
          apiServer<SearchResultsPayload>(
            `/api/v1/searches/${id}/results?sort=overall-score-high-to-low`
          ),
        ])
        return { header, summary, top: results.items.slice(0, 5) }
      })
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
  const best = Math.max(...columns.map((c) => c.summary.top_pick?.score ?? -1))

  const rows: { label: string; cell: (c: Column) => React.ReactNode }[] = [
    {
      label: "Best name",
      cell: (c) =>
        c.summary.top_pick ? (
          <span className="space-y-1">
            <span
              className={`block font-heading text-2xl font-semibold ${
                c.summary.top_pick.score === best ? "text-primary" : ""
              }`}
            >
              {c.summary.top_pick.name}
            </span>
            <span className="flex items-center gap-2">
              <span className="font-mono tabular-nums">
                {c.summary.top_pick.score}/100
              </span>
              <TierBadge tier={toTier(c.summary.top_pick.tier)} />
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">Nothing checked yet</span>
        ),
    },
    { label: "Names", cell: (c) => c.header.name_count },
    { label: "Checked", cell: (c) => c.header.checked_count },
    {
      label: "Passing",
      cell: (c) =>
        `${c.summary.pass_count} of ${c.summary.total} (${c.summary.pass_rate}%)`,
    },
    {
      label: "Average score",
      cell: (c) => (c.summary.total ? Math.round(c.summary.overall) : "None"),
    },
    {
      label: "Excellent or good",
      cell: (c) => c.summary.grading.Excellent + c.summary.grading.Good,
    },
    {
      label: "Run on",
      cell: (c) => formatDateTime(c.header.created_at),
    },
    {
      label: "Next five",
      cell: (c) => (
        <ol className="space-y-1 text-sm">
          {c.top.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <Link
                href={`/dashboard/history/${c.header.id}/results/${encodeURIComponent(item.name)}`}
                className="truncate text-primary underline-offset-4 hover:underline"
              >
                {item.name}
              </Link>
              <span className="font-mono text-muted-foreground tabular-nums">
                {item.score}
              </span>
            </li>
          ))}
        </ol>
      ),
    },
  ]

  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard" className="text-primary">
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/history">History</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Compare</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DashboardPageHeader
          title="Compare searches"
          description="The same questions asked of each: which one found a name worth keeping."
        />
        <div className="w-full overflow-x-auto border">
          <table className="w-full min-w-[40rem] text-left">
            <thead className="bg-muted/50">
              <tr>
                <th className="w-32 p-3" />
                {columns.map((c) => (
                  <th key={c.header.id} className="p-3 align-top">
                    <Link
                      href={`/dashboard/history/${c.header.id}`}
                      className="line-clamp-3 font-heading text-lg font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {c.header.query}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className={`p-3 align-top ${LABEL}`}>
                    {row.label}
                  </th>
                  {columns.map((c) => (
                    <td key={c.header.id} className="p-3 align-top">
                      {row.cell(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
