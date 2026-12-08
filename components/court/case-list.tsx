// The defendant's cases in one list: each keeps its number and its place.
import Link from "next/link"
import type { CaseBrief } from "@/lib/court"

const STATES: Record<string, string> = {
  hearing: "the hearing runs",
  adjourned: "adjourned",
  trial: "in trial",
  closed: "closed",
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
        <li key={one.id}>
          <Link href={`${base}/${one.id}`} className="block p-5">
            <span className="font-heading text-lg leading-snug">{one.brief}</span>
            <span className="mt-1 block text-sm text-muted-foreground">
              Case No. {one.id} ·{" "}
              {one.verdict
                ? one.verdict === "dismissed"
                  ? "case dismissed"
                  : one.verdict
                : (STATES[one.state] ?? one.state)} ·{" "}
              {new Date(one.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
