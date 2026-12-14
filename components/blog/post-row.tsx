import Link from "next/link"
import Image from "next/image"
import { isSafeCoverUrl } from "@/lib/blog/cover-image"
import type { PostSummary } from "@/lib/blog/types"
import DateLabel from "./date-label"

/** A query's matches, marked in a line of text. */
export function Marked({ text, query }: { text: string; query?: string }) {
  const needle = query?.trim()
  if (!needle) return <>{text}</>
  const at = text.toLowerCase().indexOf(needle.toLowerCase())
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-primary/15 text-inherit">
        {text.slice(at, at + needle.length)}
      </mark>
      {text.slice(at + needle.length)}
    </>
  )
}

/**
 * One post as a row on a ruled list: a small cover, the topic and read
 * time, the title in the serif, a two-line summary and who wrote it.
 * Hairlines between rows, nothing boxed, so a long list reads like a
 * table of contents.
 */
export default function PostRow({
  post,
  query,
}: {
  post: PostSummary
  query?: string
}) {
  const hasCover = post.coverImageUrl && isSafeCoverUrl(post.coverImageUrl)
  return (
    <li className="border-t first:border-t-0">
      <Link
        href={`/blog/${post.slug}`}
        className="group grid gap-4 py-6 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
      >
        <div className="relative aspect-[1.91/1] overflow-hidden border bg-muted transition-colors group-hover:border-primary/60 sm:aspect-[4/3]">
          {hasCover ? (
            <Image
              src={post.coverImageUrl!}
              unoptimized={!post.coverImageUrl!.startsWith("/")}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 176px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center p-3 text-center font-heading text-lg text-muted-foreground/70"
            >
              {post.title}
            </span>
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <p className="flex items-center gap-3 text-[0.6875rem] font-semibold tracking-widest uppercase">
            {post.tags[0] ? (
              <span className="truncate text-primary">{post.tags[0]}</span>
            ) : null}
            <span className="shrink-0 text-muted-foreground">
              {post.readingMinutes} min read
            </span>
          </p>
          <h3 className="font-heading text-2xl leading-tight text-balance decoration-primary/60 underline-offset-4 group-hover:underline sm:text-3xl">
            <Marked text={post.title} query={query} />
          </h3>
          {post.excerpt ? (
            <p className="line-clamp-2 text-pretty text-muted-foreground">
              <Marked text={post.excerpt} query={query} />
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {post.author.name}
            {post.publishedAt ? (
              <>
                {", "}
                <DateLabel value={post.publishedAt} />
              </>
            ) : null}
          </p>
        </div>
      </Link>
    </li>
  )
}
