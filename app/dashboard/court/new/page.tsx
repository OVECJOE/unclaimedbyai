import type { Metadata } from "next"
import OpenCourt from "@/components/court/open-court"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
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
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard" className="text-primary">
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/court">
                Idea Court
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>New case</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DashboardPageHeader
          title="Put your idea on trial"
          description="Say what the idea is and who it is for. The hearing is free and names what the market already holds; the trial is where you answer for it."
        />
        <OpenCourt initialBrief={brief} initialJudge={judge} />
      </div>
    </section>
  )
}
