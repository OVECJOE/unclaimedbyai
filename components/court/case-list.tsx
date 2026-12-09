// The defendant's cases in one list: each keeps its number and its place,
// and the ones waiting on the defendant say so.
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import type { CaseBrief } from "@/lib/court"
import CaseMenu from "./delete-case"
import { OVERALL_WORDS } from "./labels"

const STATES: Record<string, string> = {
  hearing: "The clerk is searching",
  adjourned: "Paused",
  trial: "In trial",
  closed: "Closed",
}

function status(one: CaseBrief): string {
  if (one.verdict) return OVERALL_WORDS[one.verdict] ?? one.verdict
  if (one.state === "closed") return "Case dismissed"
  return STATES[one.state] ?? one.state
}

export default function CaseList({
  cases,
  base,
}: {
  cases: CaseBrief[]
  base: string
}) {
  if (cases.length === 0) return null
  return (
    <ul className="divide-y border bg-card">
      {cases.map((one) => (
        <li key={one.id} className="flex items-center">
          <Link
            href={`${base}/${one.id}`}
            className="flex min-w-0 flex-1 items-center justify-between gap-4 p-4 transition-colors hover:bg-secondary/40 sm:p-5"
          >
            <span className="min-w-0 space-y-1">
              <span className="line-clamp-2 font-heading text-lg leading-snug">
                {one.brief}
              </span>
              <span className="block text-sm text-muted-foreground">
                {status(one)}, case {one.id}, opened{" "}
                {new Date(one.created_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              {one.needs_you ? (
                <span className="border border-primary px-2 py-0.5 text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                  Your turn
                </span>
              ) : null}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="size-5 text-muted-foreground"
              />
            </span>
          </Link>
          {one.deletable ? (
            <span className="flex w-12 shrink-0 justify-center pr-2">
              <CaseMenu id={one.id} brief={one.brief} />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
