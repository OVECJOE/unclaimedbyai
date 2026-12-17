"use client"

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Drawing } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import { platformName } from "@/lib/name-facts"
import { SITE_URL } from "@/lib/site"
import { compose, type Logo } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

type Line = { what: string; status: string }

const RESULT: Record<string, string> = {
  available: "Free",
  taken: "Taken",
}

function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  })
}

function list(items: string[]) {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

/** The record in one sentence, the way it would be quoted. */
function statement(name: string, report: CheckReport) {
  const free = report.domains
    .filter((d) => d.status === "available")
    .map((d) => d.domain.toLowerCase())
  const lead =
    free.find((d) => d.endsWith(".com")) ??
    free.find((d) => d.endsWith(".ai")) ??
    free[0]
  const others = free.length - 1
  const handles = report.socials.filter((s) => s.status === "available")
  const parts = [
    lead
      ? `${lead}${others > 0 ? ` and ${others} other website address${others === 1 ? "" : "es"}` : ""} ${others > 0 ? "were" : "was"} free to register`
      : `no website address for ${name} was free to register`,
    handles.length
      ? `@${handles[0].handle} was free on ${list(handles.map((s) => platformName(s.platform)))}`
      : "",
  ].filter(Boolean)
  return `${list(parts)}.`
}

function Results({ title, lines }: { title: string; lines: Line[] }) {
  return (
    <section className="space-y-3">
      <h4 className="font-semibold">{title}</h4>
      <div className="grid border-t border-l sm:grid-cols-2 xl:grid-cols-3">
        {lines.map((line) => (
          <div
            key={line.what}
            className="flex items-baseline justify-between gap-3 border-r border-b px-3.5 py-2.5 text-sm"
          >
            <span className="truncate">{line.what}</span>
            <span
              className={cn(
                "shrink-0",
                line.status === "available" && "font-semibold text-emerald-700",
                line.status === "taken" && "font-semibold text-rose-700"
              )}
            >
              {RESULT[line.status] ?? "Not confirmed"}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Free first, then taken, then not confirmed; .com before the rest. */
function ordered(lines: Line[]) {
  const rank = (s: string) => (s === "available" ? 0 : s === "taken" ? 1 : 2)
  return [...lines].sort(
    (a, b) =>
      rank(a.status) - rank(b.status) ||
      Number(b.what.endsWith(".com")) - Number(a.what.endsWith(".com")) ||
      a.what.localeCompare(b.what)
  )
}

function Copyable({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <dt className="font-semibold">{label}</dt>
        <dd className="break-all">{value}</dd>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Copy ${label.toLowerCase()}`}
        className="shrink-0 print:hidden"
        onClick={async () => {
          await navigator.clipboard.writeText(value).catch(() => undefined)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1600)
        }}
      >
        <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} />
      </Button>
    </div>
  )
}

/**
 * The record of one check: what was free, taken or unconfirmed, and when,
 * stated once in a sentence and then in full. It is frozen: a later check
 * of the same name never changes it, and anyone can open it again at its
 * own address to confirm it.
 */
export default function CheckRecord({
  name,
  full,
  report,
}: {
  name: string
  /** The brand's logo, when the name has one. */
  full?: Logo | null
  report: CheckReport
}) {
  const apps = report.apps?.matches.filter((app) => app.related) ?? []
  const checked = when(report.created_at)
  const address = `${SITE_URL.replace(/^https?:\/\/(www\.)?/, "")}/record/${report.id}`
  return (
    <article className="grid border bg-white text-[#16131F] shadow-xl shadow-primary/10 lg:grid-cols-[minmax(0,26rem)_1fr]">
      {/* The finding, stated once, as it would be quoted. */}
      <header className="flex flex-col gap-10 border-b p-8 sm:p-10 lg:border-r lg:border-b-0">
        {full ? (
          <Drawing
            drawing={compose(full, "icon")}
            label={`${name} icon`}
            className="w-16 border"
          />
        ) : null}
        <div className="space-y-4">
          <p className="font-semibold">Record of a name check</p>
          <p className="font-heading text-6xl leading-[0.95] tracking-tight break-words">
            {name}
          </p>
          <p className="text-lg leading-relaxed text-pretty">
            On {checked}, {statement(name, report)}
          </p>
        </div>
        <dl className="mt-auto grid gap-4 border-t pt-6 text-sm">
          <Copyable label="Record" value={report.id} />
          <Copyable label="Open this record" value={address} />
        </dl>
      </header>

      <div className="flex flex-col gap-10 p-8 sm:p-10">
        <Results
          title="Website addresses"
          lines={ordered(
            report.domains.map((d) => ({
              what: d.domain.toLowerCase(),
              status: d.status,
            }))
          )}
        />
        <Results
          title="Usernames"
          lines={ordered(
            report.socials.map((s) => ({
              what: `@${s.handle} on ${platformName(s.platform)}`,
              status: s.status,
            }))
          )}
        />
        <section className="space-y-2">
          <h4 className="font-semibold">App stores</h4>
          <p className="text-sm">
            {apps.length
              ? `${apps.length} app${apps.length === 1 ? "" : "s"} with a similar name doing the same job: ${apps.map((app) => app.title).join(", ")}.`
              : `No app on the App Store with ${name} or a name close to it doing the same job.`}
          </p>
        </section>
        <p className="mt-auto border-t pt-6 text-sm">
          &ldquo;Not confirmed&rdquo; means the registry or platform gave no
          clear answer at the time of the check. It is neither free nor taken.
        </p>
      </div>
    </article>
  )
}
