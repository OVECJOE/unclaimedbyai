"use client"

// Cases waiting for their defendant on the public door. Signed in, they
// are listed here; the dashboard keeps the full court.
import { useEffect, useState } from "react"
import CaseList from "@/components/court/case-list"
import { myCourts, type CaseBrief } from "@/lib/court"

export default function YourCases() {
  const [cases, setCases] = useState<CaseBrief[] | null>(null)

  useEffect(() => {
    myCourts()
      .then(setCases)
      .catch(() => setCases([]))
  }, [])

  if (!cases || cases.length === 0) return null
  return <CaseList cases={cases} base="/court" />
}
