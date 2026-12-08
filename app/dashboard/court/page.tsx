import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import CaseList from "@/components/court/case-list"
import OpenCourt from "@/components/court/open-court"
import DashboardPageHeader from "@/components/dashboard/page-header"
import { ApiError } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import type { CaseBrief } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Idea Court",
}

export default async function DashboardCourtPage() {
  let cases: CaseBrief[]
  try {
    cases = await apiServer<CaseBrief[]>("/api/v1/courts")
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    throw error
  }
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardPageHeader
          title="Idea Court"
          description="Put an idea on trial. The hearing names what the market already holds, the prosecutor drills you on it, the jury deliberates and the judge pronounces. Every case keeps its number and its record here."
        />
        <OpenCourt />
        {cases.length > 0 ? (
          <div className="space-y-3">
            <h2 className="font-heading text-2xl">Your cases</h2>
            <CaseList cases={cases} base="/dashboard/court" />
          </div>
        ) : null}
        <p className="text-sm text-muted-foreground">
          A case you dismiss can go on{" "}
          <Link href="/court/docket" className="underline underline-offset-4">
            the public docket
          </Link>
          , record and verdict. Guests can always use the court at{" "}
          <Link href="/court/new" className="underline underline-offset-4">
            /court/new
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
