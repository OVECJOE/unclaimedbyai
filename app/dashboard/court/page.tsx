import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import CaseList from "@/components/court/case-list"
import DashboardPageHeader from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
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
          description="Every case keeps its number and its record: the hearing, the trial, the jury and the verdict."
          actions={
            <Button asChild size="lg">
              <Link href="/dashboard/court/new">Start a new case</Link>
            </Button>
          }
        />
        {cases.length > 0 ? (
          <CaseList cases={cases} base="/dashboard/court" />
        ) : (
          <div className="border bg-card p-5">
            <p className="font-heading text-xl">The court has heard nothing yet.</p>
            <p className="mt-2 text-muted-foreground">
              Bring an idea and the clerk will open the hearing.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
