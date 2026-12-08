import DashboardPageHeader from "@/components/dashboard/page-header"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ITEMS_PER_PAGE } from "@/lib/constants"
import { clampPage } from "@/lib/pagination"
import HistoryBrowser, {
  type HistoryEntry,
} from "@/components/dashboard/history-browser"
import type { CaseBrief, CaseList } from "@/lib/court"
import { PaginationWindow } from "@/components/ui/pagination-window"
import SearchHistoryToolbar from "@/components/dashboard/search-history-toolbar"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { toCardProps } from "@/lib/dashboard-data"
import RateLimited from "@/components/dashboard/rate-limited"
import { ApiError, type SearchList } from "@/lib/api"
import { ListSkeleton } from "@/components/skeletons/shared"
import { apiServer } from "@/lib/api-server"

export const dynamic = "force-dynamic"

/** Twenty rows a page: the timeline reads best with a day or two in view. */
const HISTORY_PAGE = 20

export type HistoryFilters = {
  q?: string
  sort?: string
  from?: string
  to?: string
  quality?: string
  /** "names" or "ideas"; empty shows both together. */
  type?: string
}

function historyQuery(
  page: number,
  pageSize: number,
  filters: HistoryFilters
): string {
  const params = new URLSearchParams()
  params.set("page", String(page))
  params.set("page_size", String(pageSize))
  if (filters.q) params.set("q", filters.q)
  if (filters.sort) params.set("sort", filters.sort)
  if (filters.from) params.set("from", filters.from)
  if (filters.to) params.set("to", filters.to)
  if (filters.quality) params.set("quality", filters.quality)
  return `/api/v1/searches?${params.toString()}`
}

function pageHref(page: number, filters: HistoryFilters): string {
  const params = new URLSearchParams()
  if (page > 1) params.set("page", String(page))
  if (filters.q) params.set("q", filters.q)
  if (filters.sort) params.set("sort", filters.sort)
  if (filters.from) params.set("from", filters.from)
  if (filters.to) params.set("to", filters.to)
  if (filters.quality) params.set("quality", filters.quality)
  if (filters.type) params.set("type", filters.type)
  const query = params.toString()
  return query ? `/dashboard/history?${query}` : "/dashboard/history"
}

async function HistoryList({
  page,
  pageSize,
  filters,
}: {
  page: number
  pageSize: number
  filters: HistoryFilters
}) {
  let data: SearchList
  // Only the cases are asked for: their own pages (twenty to a page) and
  // their own total decide the page count.

  try {
    if (filters.type === "ideas") {
      const list = await apiServer<CaseList>(`/api/v1/courts?page=${page}`)

      data = { items: [], total: list.total, page, page_size: 20 }
    } else {
      data = await apiServer<SearchList>(historyQuery(page, pageSize, filters))
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    if (error instanceof ApiError && error.status === 429) {
      return <RateLimited />
    }
    throw error
  }
  const pageCount = Math.max(
    1,
    Math.ceil(data.total / (filters.type === "ideas" ? 20 : pageSize))
  )
  const currentPage = clampPage(page, pageCount)
  let items = data.items
  if (currentPage !== page && filters.type !== "ideas") {
    let clamped: SearchList | null
    try {
      clamped = await apiServer<SearchList>(
        historyQuery(currentPage, pageSize, filters)
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) redirect("/auth")
      if (error instanceof ApiError && error.status === 429) {
        return <RateLimited />
      }
      throw error
    }
    items = clamped.items
  }
  const filtered = Boolean(
    filters.q || filters.from || filters.to || filters.quality || filters.type
  )
  const dated = !filters.sort || filters.sort === "newest"
  const entries: HistoryEntry[] = items.map((item) => ({
    kind: "search",
    key: `s:${item.id}`,
    createdAt: item.created_at,
    card: toCardProps(item),
  }))
  if (filters.type !== "names" && !filters.quality) {
    const cases = await apiServer<CaseList>(
      `/api/v1/courts?page=${filters.type === "ideas" ? currentPage : 1}`
    )
      .then((list) => list.cases)
      .catch((): CaseBrief[] => [])
    const needle = (filters.q ?? "").toLowerCase()
    const from = filters.from ? new Date(filters.from).getTime() : 0
    const to = filters.to ? new Date(filters.to).getTime() + 864e5 : Infinity
    const newest = items[0] ? new Date(items[0].created_at).getTime() : Infinity
    const oldest = items.length
      ? new Date(items[items.length - 1].created_at).getTime()
      : 0
    for (const one of cases) {
      const at = new Date(one.created_at).getTime()
      if (needle && !one.brief.toLowerCase().includes(needle)) continue
      if (at < from || at >= to) continue
      // Mixed in only where they belong in time: inside the span of this
      // page of searches (page one reaches up to the present).
      if (filters.type !== "ideas") {
        if (!dated) continue
        if (at < oldest && items.length >= pageSize) continue
        if (currentPage > 1 && at > newest) continue
      }
      entries.push({
        kind: "case",
        key: `c:${one.id}`,
        createdAt: one.created_at,
        item: one,
      })
    }
    entries.sort((a, b) =>
      dated || filters.type === "ideas"
        ? b.createdAt.localeCompare(a.createdAt)
        : 0
    )
  }

  return (
    <div className="space-y-5">
      {entries.length ? (
        <HistoryBrowser
          entries={entries}
          grouped={dated || filters.type === "ideas"}
        />
      ) : (
        <div className="flex flex-col items-start gap-4 border border-dashed p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-heading text-2xl font-semibold">
              {filtered ? "No searches match these filters" : "No searches yet"}
            </p>
            <p className="max-w-prose text-sm text-muted-foreground">
              {filtered
                ? "Try removing a filter, or start a new search."
                : "Describe what you're building and we'll suggest names with a free .com. "}
              {filtered ? null : (
                <>
                  Names you checked one at a time are under{" "}
                  <Link
                    href="/dashboard/watchlist?tab=browse"
                    className="text-primary underline"
                  >
                    Watchlist
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
          <Button asChild>
            <Link
              href={filtered ? "/dashboard/history" : "/dashboard?mode=idea"}
            >
              {filtered ? "Clear filters" : "Start a search"}
            </Link>
          </Button>
        </div>
      )}
      <PaginationWindow
        currentPage={currentPage}
        pageCount={pageCount}
        getHref={(target) => pageHref(target, filters)}
      />
    </div>
  )
}

export default async function SearchHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string }>
}) {
  const params = await searchParams
  const requested = Number.parseInt(params.page ?? "", 10)
  const parsed = Number.isNaN(requested) ? 1 : requested
  const filters: HistoryFilters = {
    q: params.q || undefined,
    sort: params.sort || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
    quality: params.quality || undefined,
    type:
      params.type === "names" || params.type === "ideas"
        ? params.type
        : undefined,
  }

  const totalParams = new URLSearchParams()
  totalParams.set("page", "1")
  totalParams.set("page_size", "1")
  if (filters.q) totalParams.set("q", filters.q)
  if (filters.sort) totalParams.set("sort", filters.sort)
  if (filters.from) totalParams.set("from", filters.from)
  if (filters.to) totalParams.set("to", filters.to)
  if (filters.quality) totalParams.set("quality", filters.quality)
  const ideas = filters.type === "ideas"
  const total = await (
    ideas
      ? apiServer<CaseList>("/api/v1/courts")
      : apiServer<SearchList>(`/api/v1/searches?${totalParams.toString()}`)
  )
    .then((data) => data.total)
    .catch(() => null)

  return (
    <>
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
                <BreadcrumbPage>History</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <DashboardPageHeader
            title="Search history"
            description="Every idea you've searched, newest first. Open one to see its names again."
            actions={
              total !== null ? (
                <span className="text-sm font-semibold text-muted-foreground">
                  {total}{" "}
                  {ideas
                    ? total === 1
                      ? "case"
                      : "cases"
                    : total === 1
                      ? "search"
                      : "searches"}
                </span>
              ) : null
            }
          />
          <SearchHistoryToolbar />
          <Suspense fallback={<ListSkeleton rows={ITEMS_PER_PAGE} />}>
            <HistoryList
              page={parsed}
              pageSize={HISTORY_PAGE}
              filters={filters}
            />
          </Suspense>
        </div>
      </section>
    </>
  )
}
