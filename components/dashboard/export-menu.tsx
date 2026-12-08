"use client"

// Take the names out of the page: copy them as a list, download a
// spreadsheet, or send them to someone. It covers the names you starred
// when there are any, and all of them otherwise.
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { NameResult } from "@/lib/constants"
import { shortlistLink } from "@/lib/shortlist-link"
import { useLocalList } from "@/lib/use-local-list"

export function shortlistKey(searchId: string | number) {
  return `uba-shortlist-${searchId}`
}

function free(result: NameResult, tld: string): string {
  const one = result.domains.find((d) => d.tld === tld)
  return one
    ? one.available === null
      ? "unknown"
      : one.available
        ? "free"
        : "taken"
    : "not checked"
}

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(results: NameResult[]): string {
  const head = ["Name", "Score", "Tier", ".com", "Chatbots"]
  const rows = results.map((r) => [
    r.name,
    r.score,
    r.tier,
    free(r, "com"),
    r.aiAssociation,
  ])
  return [head, ...rows].map((row) => row.map(csvCell).join(",")).join("\n")
}

export function toText(results: NameResult[], query: string): string {
  const lines = results.map(
    (r) => `${r.name}, ${r.score}/100, .com ${free(r, "com")}`
  )
  return [`Names for: ${query}`, ...lines].join("\n")
}

export default function ExportMenu({
  searchId,
  query,
  results,
}: {
  searchId: string | number
  query: string
  results: NameResult[]
}) {
  const [starred] = useLocalList(shortlistKey(searchId))
  const mine = results.filter((r) => starred.includes(r.name))
  const scope = mine.length ? mine : results
  const word = mine.length ? "shortlist" : "all names"
  if (results.length === 0) return null

  async function copy() {
    try {
      await navigator.clipboard.writeText(toText(scope, query))
      toast.success(
        `Copied ${scope.length} ${scope.length === 1 ? "name" : "names"}.`
      )
    } catch {
      toast.error("Could not copy. Try the download instead.")
    }
  }

  async function copyLink() {
    const url = shortlistLink({
      brief: query,
      names: scope.map((r) => ({
        name: r.name,
        score: r.score,
        com: r.domains.find((d) => d.tld === "com")?.available ?? null,
      })),
    })
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copied. Anyone with it can read the list.")
    } catch {
      toast.error("Could not copy the link.")
    }
  }

  function download() {
    const blob = new Blob([toCsv(scope)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `names-${searchId}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  function share() {
    const text = toText(scope, query)
    if (typeof navigator.share === "function") {
      void navigator
        .share({ title: `Names for ${query}`, text })
        .catch(() => {})
    } else {
      window.location.href = `mailto:?subject=${encodeURIComponent(`Names for ${query}`)}&body=${encodeURIComponent(text)}`
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          {scope.length} in your {word}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void copy()}>
          Copy as a list
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void copyLink()}>
          Copy a read-only link
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={download}>
          Download as spreadsheet
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={share}>Send to someone</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
