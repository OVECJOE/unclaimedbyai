import type { Metadata } from "next"
import Link from "next/link"
import OpenCourt from "@/components/court/open-court"
import DashboardPageHeader from "@/components/dashboard/page-header"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Put your idea on trial",
}

export default async function NewCasePage({
  searchParams,
}: {
  searchParams: Promise<{ brief?: string; judge?: string }>
}) {
  const { brief = "", judge = "house" } = await searchParams
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardPageHeader
          title="Put your idea on trial"
          description="Say what the idea is and who it is for. The hearing is free and names what the market already holds; the trial is where you answer for it."
        />
        <OpenCourt initialBrief={brief} initialJudge={judge} />
        <p className="text-sm text-muted-foreground">
          <Link href="/dashboard/court" className="underline underline-offset-4">
            Back to the court
          </Link>
        </p>
      </div>
    </section>
  )
}
