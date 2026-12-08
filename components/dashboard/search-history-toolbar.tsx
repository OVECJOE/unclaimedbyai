"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { Input } from "@/components/ui/input"
import SearchHistoryFilters from "@/components/dashboard/search-history-filters"

export default function SearchHistoryToolbar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlQuery = searchParams.get("q") ?? ""
  const [value, setValue] = useState(urlQuery)
  const [lastQuery, setLastQuery] = useState(urlQuery)
  if (urlQuery !== lastQuery) {
    setLastQuery(urlQuery)
    setValue(urlQuery)
  }

  const [, startTransition] = useTransition()
  const input = useRef<HTMLInputElement>(null)
  const type = searchParams.get("type") ?? ""

  function go(patch: Record<string, string>, replace = false) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, next] of Object.entries(patch)) {
      if (next) params.set(key, next)
      else params.delete(key)
    }
    params.delete("page")
    const query = params.toString()
    const href = query ? `/dashboard/history?${query}` : "/dashboard/history"
    startTransition(() => (replace ? router.replace(href) : router.push(href)))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    go({ q: value.trim() })
  }

  // The list follows the box a moment after you stop typing.
  useEffect(() => {
    if (value.trim() === urlQuery) return
    const timer = window.setTimeout(() => go({ q: value.trim() }, true), 350)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  // "/" jumps to the box from anywhere on the page.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (event.key !== "/" || /input|textarea|select/i.test(target.tagName))
        return
      event.preventDefault()
      input.current?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <form onSubmit={submit} className="flex items-end gap-10">
          <div className="flex flex-1 items-center gap-2">
            <HugeiconsIcon icon={Search01Icon} className="text-primary" />
            <Input
              ref={input}
              type="search"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Search by what you were building"
              aria-label="Search history"
              className="text-lg placeholder:text-lg md:text-xl md:placeholder:text-xl [&::-webkit-search-cancel-button]:appearance-none"
            />
          </div>
          <SearchHistoryFilters show="desktop" />
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Filters as you type. Press / to jump here.
          </p>
          <div role="group" aria-label="Show" className="flex border">
            {[
              { value: "", label: "Everything" },
              { value: "names", label: "Names" },
              { value: "ideas", label: "Ideas on trial" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={type === option.value}
                onClick={() => go({ type: option.value })}
                className={`px-3 py-1.5 text-xs font-semibold tracking-widest uppercase ${
                  type === option.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <SearchHistoryFilters show="mobile" />
    </div>
  )
}
