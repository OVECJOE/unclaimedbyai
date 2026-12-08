"use client"

// The blog's front door: search that filters as you type and topic chips,
// both on the page, with no round trip. Nothing typed and no topic chosen
// shows the editorial front page the server drew (the children); anything
// else swaps it for the matching posts.
import { useEffect, useMemo, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import type { PostSummary } from "@/lib/blog/types"
import { cn } from "@/lib/utils"
import PostRow from "./post-row"

export type Topic = { tag: string; count: number }

function words(post: PostSummary) {
  return `${post.title} ${post.excerpt} ${post.tags.join(" ")} ${post.author.name}`.toLowerCase()
}

export default function BlogExplorer({
  posts,
  topics,
  children,
}: {
  posts: PostSummary[]
  topics: Topic[]
  children: React.ReactNode
}) {
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  // "/" jumps to the search box from anywhere on the page.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const indexed = useMemo(
    () => posts.map((post) => ({ post, text: words(post) })),
    [posts]
  )
  const needle = query.trim().toLowerCase()
  const filtering = needle.length > 0 || topic !== null
  const matches = useMemo(() => {
    if (!filtering) return []
    const parts = needle.split(/\s+/).filter(Boolean)
    return indexed
      .filter(
        ({ post, text }) =>
          (topic === null || post.tags.includes(topic)) &&
          parts.every((part) => text.includes(part))
      )
      .map(({ post }) => post)
  }, [indexed, needle, topic, filtering])

  return (
    <div className="space-y-10">
      <div data-field-avoid className="space-y-4">
        <label className="relative mx-auto block max-w-xl">
          <span className="sr-only">Search the blog</span>
          <HugeiconsIcon
            icon={Search01Icon}
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("")
            }}
            type="search"
            placeholder="Search every post"
            autoComplete="off"
            className="h-12 w-full border bg-background pr-24 pl-12 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear the search"
              onClick={() => {
                setQuery("")
                input.current?.focus()
              }}
              className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-5" />
            </button>
          ) : (
            <kbd className="absolute top-1/2 right-4 hidden -translate-y-1/2 border px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-foreground sm:block">
              Press /
            </kbd>
          )}
        </label>

        {topics.length > 0 ? (
          <div
            role="group"
            aria-label="Topics"
            className="-mx-4 scrollbar-none overflow-x-auto px-4 sm:mx-0 sm:px-0"
          >
            <ul className="mx-auto flex w-max gap-1.5 sm:w-auto sm:flex-wrap sm:justify-center">
              <li>
                <Chip active={topic === null} onClick={() => setTopic(null)}>
                  All posts
                </Chip>
              </li>
              {topics.map((entry) => (
                <li key={entry.tag}>
                  <Chip
                    active={topic === entry.tag}
                    onClick={() =>
                      setTopic(topic === entry.tag ? null : entry.tag)
                    }
                  >
                    {entry.tag}
                    <span className="ml-1.5 opacity-60">{entry.count}</span>
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {filtering ? (
        <section aria-live="polite" className="space-y-4">
          <p className="border-b pb-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {matches.length === 0
              ? "No posts match"
              : `${matches.length} ${matches.length === 1 ? "post" : "posts"}`}
            {topic ? `, filed under ${topic}` : ""}
            {needle ? `, for “${query.trim()}”` : ""}
          </p>
          {matches.length > 0 ? (
            <ul>
              {matches.map((post) => (
                <PostRow key={post.id} post={post} query={query} />
              ))}
            </ul>
          ) : (
            <div className="space-y-3 py-10 text-center">
              <p className="font-heading text-3xl">Nothing here yet.</p>
              <p className="text-muted-foreground">
                Try a shorter word, or clear the filters to see everything.
              </p>
              <button
                type="button"
                className="text-sm font-semibold text-primary underline underline-offset-4"
                onClick={() => {
                  setQuery("")
                  setTopic(null)
                }}
              >
                Show all posts
              </button>
            </div>
          )}
        </section>
      ) : (
        children
      )}
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-8 items-center border px-3 text-[0.6875rem] font-semibold tracking-widest uppercase transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/30 text-primary hover:bg-primary/10"
      )}
    >
      {children}
    </button>
  )
}
