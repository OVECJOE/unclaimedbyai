import DashboardPageHeader from "@/components/dashboard/page-header"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import { redirect } from "next/navigation"
import { Suspense } from "react"
import WatchlistTabs from "@/components/dashboard/watchlist-tabs"
import { WatchlistSkeleton } from "@/components/skeletons/watchlist"
import UpgradeButton from "@/components/dashboard/upgrade-button"
import { ApiError, type CheckedList, type PlanInfo } from "@/lib/api"
import { apiServer } from "@/lib/api-server"

export const dynamic = "force-dynamic"

async function InitialChecked({ tab }: { tab: "watching" | "browse" }) {
  let data: CheckedList
  try {
    data = await apiServer<CheckedList>("/api/v1/names/checked?watched=0")
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    throw error
  }
  return <WatchlistTabs initialChecked={data} initialTab={tab} />
}

export default async function WatchlistPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const [{ tab }, plan] = await Promise.all([
    searchParams,
    apiServer<PlanInfo>("/api/v1/plan").catch((): PlanInfo | null => null),
  ])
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
              <BreadcrumbPage>Watchlist</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <DashboardPageHeader
          title="Watchlist"
          description="Pick the names you are considering, then let us guard them. We recheck their domains and handles every few hours and email you the moment something changes, so you hear it here before you read it anywhere else."
        />
        {plan && plan.tier !== "pro" ? (
          <div className="flex flex-col gap-3 border border-primary/40 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              <span className="font-semibold">Watching names needs Pro.</span>{" "}
              <span className="text-muted-foreground">
                You can browse the names you have checked on any plan.
              </span>
            </p>
            <UpgradeButton size="default" className="shrink-0" />
          </div>
        ) : null}
        <Suspense fallback={<WatchlistSkeleton />}>
          <InitialChecked tab={tab === "browse" ? "browse" : "watching"} />
        </Suspense>
      </div>
    </section>
  )
}
