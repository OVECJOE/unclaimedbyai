"use client"

// Status tabs, search and sort for the posts table. Each change is a new
// address, so the server does the filtering and a reload keeps it.
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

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
      <Tabs value={status} onValueChange={(value) => go({ status: value })}>
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Input
        type="search"
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Search title, address or tag"
        aria-label="Search posts"
        className="max-w-xs"
      />
      <Select value={sort} onValueChange={(value) => go({ sort: value })}>
        <SelectTrigger aria-label="Sort posts" className="w-48">
          <span>{SORTS.find((o) => o.value === sort)?.label ?? "Sort"}</span>
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            {SORTS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
