"use client"

// Cases waiting for their defendant: adjourned ones keep their place and
// their orders, and the link is the key to each one.
import { useEffect, useState } from "react"
import Link from "next/link"
import { myCourts, type CaseBrief } from "@/lib/court"

const STATES: Record<string, string> = {
  hearing: "the hearing runs",
  adjourned: "adjourned",
  trial: "in trial",
  closed: "closed",
}

export default function YourCases() {
  const [cases, setCases] = useState<CaseBrief[] | null>(null)

  useEffect(() => {
    myCourts()
      .then(setCases)
      .catch(() => setCases([]))
  }, [])

  if (!cases || cases.length === 0) return null
  return (
    <section className="border bg-card p-6">
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        Your cases
      </p>
      <ul className="mt-4 divide-y">
        {cases.map((one) => (
          <li key={one.id} className="py-3 first:pt-0 last:pb-0">
            <Link href={`/court/${one.id}`} className="block">
              <span className="font-heading text-lg leading-snug">{one.brief}</span>
              <span className="mt-1 block text-sm text-muted-foreground">
                Case No. {one.id} ·{" "}
                {one.verdict
                  ? one.verdict === "dismissed"
                    ? "case dismissed"
                    : one.verdict
                  : STATES[one.state] ?? one.state}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
