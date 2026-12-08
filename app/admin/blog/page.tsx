import Link from "next/link"
import { Suspense } from "react"
import PostsFilters from "@/components/admin/posts-filters"
import PostsTable from "@/components/admin/posts-table"
import { Button } from "@/components/ui/button"
import { PaginationWindow } from "@/components/ui/pagination-window"
import { ADMIN_POSTS_PER_PAGE } from "@/lib/blog/config"
import { requireEditor } from "@/lib/blog/session"
import { adminStats, listAdminPosts } from "@/lib/blog/store"
import type { AdminPostFilter } from "@/lib/blog/types"
import { clampPage } from "@/lib/pagination"

type Search = { page?: string; status?: string; q?: string; sort?: string }

function Stat({
  label,
  value,
  href,
  hot = false,
}: {
  label: string
  value: number
  href?: string
  hot?: boolean
}) {
  const body = (
    <div className="space-y-1 p-4">
      <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={`font-heading text-4xl tabular-nums ${hot && value ? "text-primary" : ""}`}
      >
        {value}
      </p>
    </div>
  )
  return href ? (
    <Link href={href} className="block transition-colors hover:bg-primary/5">
      {body}
    </Link>
  ) : (
    body
  )
}

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams?: Promise<Search>
}) {
  // Each admin page checks for itself: the layout's redirect does not stop
  // the page beneath it from rendering into the response.
  await requireEditor()
  const raw = (await searchParams) ?? {}
  const filter: AdminPostFilter = {
    status:
      raw.status === "published" || raw.status === "draft" ? raw.status : "all",
    q: raw.q ?? "",
    sort:
      raw.sort === "published" || raw.sort === "title" || raw.sort === "boosts"
        ? raw.sort
        : "updated",
  }
  const requested = Number.parseInt(raw.page ?? "", 10)
  const parsed = Number.isNaN(requested) ? 1 : requested

  const stats = await adminStats()
  let { items, total } = await listAdminPosts(
    filter,
    parsed,
    ADMIN_POSTS_PER_PAGE
  )
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_POSTS_PER_PAGE))
  const currentPage = clampPage(parsed, pageCount)
  if (currentPage !== parsed) {
    ;({ items, total } = await listAdminPosts(
      filter,
      currentPage,
      ADMIN_POSTS_PER_PAGE
    ))
  }
  const keep = new URLSearchParams()
  if (filter.status !== "all") keep.set("status", filter.status)
  if (filter.q) keep.set("q", filter.q)
  if (filter.sort !== "updated") keep.set("sort", filter.sort)
  const filtered = filter.status !== "all" || filter.q !== ""

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-4xl font-semibold">Posts</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/blog/comments">
              Comments
              {stats.pendingComments ? ` (${stats.pendingComments})` : ""}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/blog/new">New post</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y border sm:grid-cols-5 sm:divide-y-0">
        <Stat label="Posts" value={stats.posts} />
        <Stat label="Published" value={stats.published} />
        <Stat label="Drafts" value={stats.drafts} />
        <Stat label="Boosts" value={stats.boosts} />
        <Stat
          label="Comments waiting"
          value={stats.pendingComments}
          href="/admin/blog/comments"
          hot
        />
      </div>

      <Suspense>
        <PostsFilters />
      </Suspense>

      {items.length ? (
        <>
          <PostsTable posts={items} />
          <PaginationWindow
            currentPage={currentPage}
            pageCount={pageCount}
            getHref={(page) => {
              const next = new URLSearchParams(keep)
              next.set("page", String(page))
              return `/admin/blog?${next.toString()}`
            }}
          />
        </>
      ) : (
        <p className="text-muted-foreground">
          {filtered
            ? "No posts match. Clear the search or pick another tab."
            : "No posts yet. Create the first one."}
        </p>
      )}
    </div>
  )
}
