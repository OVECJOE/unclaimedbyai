import Link from "next/link"
import { notFound } from "next/navigation"
import { PaginationWindow } from "@/components/ui/pagination-window"
import {
  BLOG_HEADLINE,
  BLOG_SUBHEADING,
  POSTS_PER_PAGE,
} from "@/lib/blog/config"
import { listPublishedPostsPage, listPublishedTags } from "@/lib/blog/store"
import BlogExplorer from "./blog-explorer"
import { CompactCard, FeatureCard } from "./blog-card"
import EmptyBlogIllustration from "./empty-blog-illustration"
import PostRow from "./post-row"
import { SectionHeader } from "@/components/public/section-header"
import LetterField from "@/components/fields/letter-field"

export function blogPageHref(page: number): string {
  return page === 1 ? "/blog" : `/blog/page/${page}`
}

// Every published post, lightly, so search and topics work on the page.
const EVERYTHING = 500

export default async function BlogListing({ page }: { page: number }) {
  const [{ items, total }, tags, everything] = await Promise.all([
    listPublishedPostsPage(page, POSTS_PER_PAGE),
    listPublishedTags(),
    listPublishedPostsPage(1, EVERYTHING),
  ])
  const pageCount = Math.max(1, Math.ceil(total / POSTS_PER_PAGE))

  if (page > pageCount) notFound()

  // The first page is an editorial front: one big story, two beside it,
  // then a ruled list. Later pages are the list alone, since "newest"
  // there would just be an arbitrary one.
  const front = page === 1 ? items.slice(0, 3) : []
  const list = page === 1 ? items.slice(3) : items

  return (
    <section className="px-4 pb-16">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="relative isolate -mx-4 overflow-hidden border-b px-4 pt-16 pb-12 md:pt-24">
          <LetterField quiet />
          <SectionHeader
            as="h1"
            eyebrow="The blog"
            title={BLOG_HEADLINE}
            lede={BLOG_SUBHEADING}
          />
        </div>

        {items.length ? (
          <BlogExplorer
            posts={everything.items}
            topics={tags.map((entry) => ({
              tag: entry.tag,
              count: entry.count,
            }))}
          >
            <div className="space-y-12">
              {front.length ? (
                <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
                  <ul aria-label="Latest post">
                    <FeatureCard post={front[0]} />
                  </ul>
                  {front.length > 1 ? (
                    <div className="space-y-2 lg:border-l lg:pl-10">
                      <h2 className="text-xs font-semibold tracking-widest text-primary uppercase">
                        Also new
                      </h2>
                      <ul>
                        {front.slice(1).map((post) => (
                          <CompactCard key={post.id} post={post} />
                        ))}
                      </ul>
                      {tags.length ? (
                        <div className="space-y-3 border-t pt-5">
                          <h2 className="text-xs font-semibold tracking-widest text-primary uppercase">
                            Browse by topic
                          </h2>
                          <ul className="divide-y border">
                            {tags.slice(0, 8).map((entry) => (
                              <li key={entry.slug}>
                                <Link
                                  href={`/blog/tag/${entry.slug}`}
                                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm transition-colors hover:bg-primary/5 hover:text-primary"
                                >
                                  <span className="truncate font-medium">
                                    {entry.tag}
                                  </span>
                                  <span className="font-mono text-xs text-muted-foreground">
                                    {entry.count}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {list.length ? (
                <div className="space-y-2">
                  <h2 className="border-t pt-6 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    {front.length ? "More writing" : "All posts"}
                  </h2>
                  <ul>
                    {list.map((post) => (
                      <PostRow key={post.id} post={post} />
                    ))}
                  </ul>
                </div>
              ) : null}

              <PaginationWindow
                currentPage={page}
                pageCount={pageCount}
                getHref={blogPageHref}
              />
            </div>
          </BlogExplorer>
        ) : (
          <div className="mt-8">
            <EmptyBlogIllustration />
          </div>
        )}
      </div>
    </section>
  )
}
