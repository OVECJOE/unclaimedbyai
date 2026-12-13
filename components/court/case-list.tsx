"use client"

// The defendant's cases in one list: each keeps its number and its place,
// and the ones waiting on the defendant say so.
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
  if (one.state === "closed")
    return one.needs_more ? "Needs more detail" : "Case dismissed"
  return STATES[one.state] ?? one.state
}

const EYEBROW = "text-[0.6875rem] font-semibold tracking-widest uppercase"

function opened(one: CaseBrief): string {
  return new Date(one.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function YourTurn() {
  return (
    <span
      className={`${EYEBROW} border border-primary px-2 py-0.5 whitespace-nowrap text-primary`}
    >
      Your turn
    </span>
  )
}

export default function CaseList({
  cases,
  base,
}: {
  cases: CaseBrief[]
  base: string
}) {
  const router = useRouter()
  if (cases.length === 0) return null
  const menus = cases.some((one) => one.deletable)
  return (
    <>
      <ul className="space-y-3 md:hidden">
        {cases.map((one) => (
          <li key={one.id} className="flex items-start border bg-card">
            <Link
              href={`${base}/${one.id}`}
              className="block min-w-0 flex-1 space-y-3 p-4 transition-colors hover:bg-secondary/40"
            >
              <span className="line-clamp-3 font-heading text-lg leading-snug">
                {one.brief}
              </span>
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  {status(one)}, opened {opened(one)}
                </span>
                {one.needs_you ? <YourTurn /> : null}
              </span>
            </Link>
            {one.deletable ? (
              <span className="shrink-0 pt-2 pr-1">
                <CaseMenu id={one.id} brief={one.brief} />
              </span>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="hidden border bg-card md:block">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className={`${EYEBROW} px-5`}>Idea</TableHead>
              <TableHead className={`${EYEBROW} w-44`}>Status</TableHead>
              <TableHead className={`${EYEBROW} w-32`}>Opened</TableHead>
              <TableHead className="w-32">
                <span className="sr-only">Waiting on you</span>
              </TableHead>
              {menus ? (
                <TableHead className="w-14">
                  <span className="sr-only">Actions</span>
                </TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((one) => (
              <TableRow
                key={one.id}
                className="cursor-pointer"
                onClick={(e) => {
                  if (!(e.target as Element).closest("a, button"))
                    router.push(`${base}/${one.id}`)
                }}
              >
                <TableCell className="px-5 py-4 whitespace-normal">
                  <Link
                    href={`${base}/${one.id}`}
                    className="line-clamp-2 font-heading text-lg leading-snug underline-offset-4 hover:underline"
                  >
                    {one.brief}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-normal">
                  {status(one)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {opened(one)}
                </TableCell>
                <TableCell>{one.needs_you ? <YourTurn /> : null}</TableCell>
                {menus ? (
                  // The menu's dialog is a child of this cell, so its clicks
                  // must not open the case.
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {one.deletable ? (
                      <CaseMenu id={one.id} brief={one.brief} />
                    ) : null}
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
