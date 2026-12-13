"use client"

// The history timeline: name searches and Idea Court cases together,
// grouped by day, with the ones you pinned on top and the ones that
// arrived since you last looked marked new. Tick several to pin, compare
// or delete them together.
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  SearchResultCard,
  type SearchResultCardProps,
} from "@/components/dashboard/search-result-card"
import { OVERALL_WORDS } from "@/components/court/labels"
import { formatDateTime } from "@/lib/utils"
import { deleteSearch, restoreSearch } from "@/lib/api"
import CaseMenu from "@/components/court/delete-case"
import { deleteCourt, type CaseBrief } from "@/lib/court"
import { useLocalList, useLocalText, writeLocal } from "@/lib/use-local-list"

export type HistoryEntry =
  | {
      kind: "search"
      key: string
      createdAt: string
      card: SearchResultCardProps
    }
  | { kind: "case"; key: string; createdAt: string; item: CaseBrief }

const SEEN = "uba-history-seen"
const PINS = "uba-history-pins"

function groupName(iso: string, now: number): string {
  const day = new Date(iso)
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const diff = Math.floor(
    (start.getTime() - new Date(day).setHours(0, 0, 0, 0)) / 864e5
  )
  if (diff <= 0) return "Today"
  if (diff === 1) return "Yesterday"
  if (diff < 7) return "This week"
  if (diff < 30) return "Earlier this month"
  return day.toLocaleDateString(undefined, { month: "long", year: "numeric" })
}

const CASE_STATE: Record<string, string> = {
  hearing: "The clerk is searching",
  adjourned: "Paused",
  trial: "In trial",
  closed: "Closed",
}

function CaseRow({ item, isNew }: { item: CaseBrief; isNew: boolean }) {
  const status = item.verdict
    ? (OVERALL_WORDS[item.verdict] ?? item.verdict)
    : item.state === "closed"
      ? item.needs_more
        ? "Needs more detail"
        : "Case dismissed"
      : (CASE_STATE[item.state] ?? item.state)
  const link = (
    <Link
      href={`/dashboard/court/${item.id}`}
      className="block py-4 pr-2 pl-8 transition-colors hover:bg-secondary/40"
    >
      <p className="mb-1 flex flex-wrap items-center gap-2 text-[0.625rem] font-semibold tracking-widest uppercase">
        <span className="text-primary">Idea Court</span>
        {isNew ? (
          <span className="border border-primary px-1.5 py-0.5 text-primary">
            New
          </span>
        ) : null}
        {item.needs_you ? (
          <span className="border border-primary px-1.5 py-0.5 text-primary">
            Your turn
          </span>
        ) : null}
      </p>
      <h5 className="line-clamp-2 font-heading text-lg font-semibold md:text-xl">
        {item.brief}
      </h5>
      <p className="text-sm text-muted-foreground">
        {status}, {formatDateTime(item.created_at)}
      </p>
    </Link>
  )
  return (
    <div className="group relative">
      {link}
      {item.deletable ? (
        <div className="z-10 flex justify-end px-2 pb-2 sm:absolute sm:right-2 sm:bottom-3 sm:p-0 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
          <CaseMenu id={item.id} brief={item.brief} variant="icon" />
        </div>
      ) : null}
    </div>
  )
}

export default function HistoryBrowser({
  entries,
  grouped,
}: {
  entries: HistoryEntry[]
  grouped: boolean
}) {
  const router = useRouter()
  const [pins, setPins] = useLocalList(PINS)
  const seenText = useLocalText(SEEN)
  const seen = Number(seenText) || 0
  const [chosen, setChosen] = useState<string[]>([])
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  // Fixed at first render so the groups do not shift at midnight under you.
  const [now] = useState(() => Date.now())
  const latest = useRef(now)

  // What you have seen is what was on screen when you left.
  useEffect(() => {
    const at = latest.current
    return () => writeLocal(SEEN, String(at))
  }, [])

  const pinned = entries.filter((entry) => pins.includes(entry.key))
  const rest = entries.filter((entry) => !pins.includes(entry.key))
  const sections = useMemo(() => {
    const out: { title: string; items: HistoryEntry[] }[] = []
    if (pinned.length) out.push({ title: "Pinned", items: pinned })
    if (!grouped) {
      out.push({ title: pinned.length ? "The rest" : "", items: rest })
      return out
    }
    for (const entry of rest) {
      const title = groupName(entry.createdAt, now)
      const last = out[out.length - 1]
      if (last && last.title === title) last.items.push(entry)
      else out.push({ title, items: [entry] })
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, pins, grouped, now])

  const searchIds = chosen
    .filter((key) => key.startsWith("s:"))
    .map((key) => key.slice(2))
  const casesChosen = chosen
    .filter((key) => key.startsWith("c:"))
    .flatMap((key) => {
      const entry = entries.find((one) => one.key === key)
      return entry && entry.kind === "case" ? [entry.item] : []
    })
  const caseIds = casesChosen
    .filter((one) => one.deletable)
    .map((one) => one.id)
  const keptCases = casesChosen.length - caseIds.length
  const allPinned =
    chosen.length > 0 && chosen.every((key) => pins.includes(key))

  function toggle(key: string, value: boolean) {
    setChosen((list) =>
      value ? [...new Set([...list, key])] : list.filter((item) => item !== key)
    )
  }

  function togglePin(keys: string[], pin: boolean) {
    const without = pins.filter((key) => !keys.includes(key))
    setPins(pin ? [...without, ...keys] : without)
  }

  async function removeChosen() {
    setBusy(true)
    const ids = searchIds.map(Number)
    const done: number[] = []
    for (const id of ids) {
      try {
        await deleteSearch(id)
        done.push(id)
      } catch {
        // Carry on: report what did go through.
      }
    }
    let casesGone = 0
    for (const id of caseIds) {
      try {
        await deleteCourt(id)
        casesGone += 1
      } catch {
        // Reported below with the rest.
      }
    }
    setBusy(false)
    setConfirming(false)
    setChosen([])
    router.refresh()
    const failed = ids.length - done.length + (caseIds.length - casesGone)
    if (failed) toast.error(`${failed} could not be deleted.`)
    if (casesGone) {
      toast.success(
        `${casesGone} ${casesGone === 1 ? "case" : "cases"} deleted.`
      )
    }
    if (done.length) {
      toast(
        `${done.length} ${done.length === 1 ? "search" : "searches"} retired.`,
        {
          duration: 8000,
          action: {
            label: "Undo",
            onClick: () => {
              void Promise.all(done.map((id) => restoreSearch(id)))
                .then(() => {
                  router.refresh()
                  toast.success("Brought back.")
                })
                .catch(() => toast.error("Could not bring them all back."))
            },
          },
        }
      )
    }
  }

  return (
    <div className="space-y-6">
      {chosen.length ? (
        <div
          role="toolbar"
          aria-label="Actions for the chosen rows"
          className="sticky top-14 z-20 space-y-2 border bg-card p-3 sm:flex sm:items-center sm:gap-2 sm:space-y-0 md:top-2"
        >
          <div className="flex items-center justify-between gap-3 sm:mr-auto">
            <span className="text-sm font-medium">{chosen.length} chosen</span>
            <Button
              size="xs"
              variant="ghost"
              className="sm:order-last"
              onClick={() => setChosen([])}
            >
              Clear
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:flex">
            <Button
              size="sm"
              variant="outline"
              className="px-2 sm:px-4"
              onClick={() => {
                togglePin(chosen, !allPinned)
                setChosen([])
              }}
            >
              {allPinned ? "Unpin" : "Pin"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="px-2 sm:px-4"
              disabled={searchIds.length < 2 || searchIds.length > 4}
              title={
                searchIds.length < 2 || searchIds.length > 4
                  ? "Choose two to four searches to compare"
                  : undefined
              }
              onClick={() =>
                router.push(
                  `/dashboard/history/compare?ids=${searchIds.join(",")}`
                )
              }
            >
              Compare
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="px-2 sm:px-4"
              disabled={searchIds.length + caseIds.length === 0}
              onClick={() => setConfirming(true)}
            >
              Delete
            </Button>
          </div>
        </div>
      ) : null}

      {sections.map((section) => (
        <section key={section.title || "all"} className="space-y-1">
          {section.title ? (
            <h2 className="border-b pb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              {section.title}
            </h2>
          ) : null}
          <ul className="divide-y">
            {section.items.map((entry) => {
              const isNew =
                seen > 0 && new Date(entry.createdAt).getTime() > seen
              return (
                <li key={entry.key}>
                  {entry.kind === "search" ? (
                    <SearchResultCard
                      {...entry.card}
                      picker={{
                        selected: chosen.includes(entry.key),
                        onSelect: (value) => toggle(entry.key, value),
                        pinned: pins.includes(entry.key),
                        onPin: () =>
                          togglePin([entry.key], !pins.includes(entry.key)),
                        isNew,
                      }}
                    />
                  ) : (
                    <div className="relative">
                      <Checkbox
                        checked={chosen.includes(entry.key)}
                        onCheckedChange={(value) =>
                          toggle(entry.key, value === true)
                        }
                        aria-label={`Choose the case "${entry.item.brief}"`}
                        className="absolute top-5 left-2 z-10"
                      />
                      <CaseRow item={entry.item} isNew={isNew} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete{" "}
              {[
                searchIds.length
                  ? `${searchIds.length} ${searchIds.length === 1 ? "search" : "searches"}`
                  : "",
                caseIds.length
                  ? `${caseIds.length} Idea Court ${caseIds.length === 1 ? "case" : "cases"}`
                  : "",
              ]
                .filter(Boolean)
                .join(" and ")}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {searchIds.length
                ? "Each search's slot comes back, and Undo sits in the toast for a few seconds. "
                : ""}
              {caseIds.length
                ? "A deleted case goes for good, with its record, files and docket entry. "
                : ""}
              {keptCases
                ? `${keptCases} ${keptCases === 1 ? "case is" : "cases are"} on trial and ${keptCases === 1 ? "stays" : "stay"}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep them</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void removeChosen()
              }}
            >
              {busy ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
