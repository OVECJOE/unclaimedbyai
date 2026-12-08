"use client"

// Status tabs, search and sort for the posts table. Each change is a new
// address, so the server does the filtering and a reload keeps it.
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"

const TABS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
]

const SORTS = [
  { value: "updated", label: "Recently edited" },
  { value: "published", label: "Recently published" },
  { value: "boosts", label: "Most boosted" },
  { value: "title", label: "Title A to Z" },
]

export default function PostsFilters() {
  const router = useRouter()
  const path = usePathname()
  const params = useSearchParams()
  const status = params.get("status") ?? "all"
  const sort = params.get("sort") ?? "updated"
  const [q, setQ] = useState(params.get("q") ?? "")

  function go(next: Record<string, string>) {
    const query = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== "all" && value !== "updated") query.set(key, value)
      else query.delete(key)
    }
    query.delete("page")
    const text = query.toString()
    router.replace(text ? `${path}?${text}` : path)
  }

  // Wait for a pause in typing before asking the server.
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return
    const timer = window.setTimeout(() => go({ q }), 300)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="tablist" aria-label="Status" className="flex border">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => go({ status: tab.value })}
            className={`px-3 py-2 text-xs font-semibold tracking-widest uppercase ${
              status === tab.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <Input
        type="search"
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Search title, address or tag"
        aria-label="Search posts"
        className="max-w-xs"
      />
      <select
        value={sort}
        onChange={(event) => go({ sort: event.target.value })}
        aria-label="Sort posts"
        className="h-9 border bg-background px-2 text-sm"
      >
        {SORTS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
