import DashboardPageHeader from "@/components/dashboard/page-header"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { headers } from "next/headers"
import { getMeServer, apiServer, isLoggedOut } from "@/lib/api-server"
import type { OrderItem } from "@/lib/api"
import { redirect } from "next/navigation"
import type { BoughtPack } from "@/components/dashboard/my-packs"

export default async function BillingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = (await headers()).get("x-pathname")
  const activeTab =
    pathname === "/dashboard/billing/history" ? "history" : "overview"

  let totalSpent = 0
  const user = await getMeServer().catch((error: unknown) => {
    if (isLoggedOut(error)) redirect("/auth")
    return null
  })
  if (user) {
    try {
      const [orders, packs] = await Promise.all([
        apiServer<OrderItem[]>("/api/v1/orders"),
        apiServer<BoughtPack[]>("/api/v1/packs/bought").catch(
          (): BoughtPack[] => []
        ),
      ])
      totalSpent =
        [...orders.filter((order) => order.status === "paid"), ...packs].reduce(
          (sum, paid) => sum + paid.amount_minor,
          0
        ) / 100
    } catch {
      totalSpent = 0
    }
  }

  return (
    <>
      <section className="px-4 py-10">
        <div className="mx-auto max-w-7xl space-y-5">
          <DashboardPageHeader
            title="Billing"
            description={
              <>
                Total spent:{" "}
                <span className="font-mono font-semibold text-primary">
                  ${totalSpent.toFixed(2)}
                </span>
              </>
            }
          />
          <Tabs defaultValue={activeTab}>
            <div>
              <TabsList variant="line" className="w-full border-b">
                <TabsTrigger value="overview" asChild>
                  <Link href="/dashboard/billing">Overview</Link>
                </TabsTrigger>
                <TabsTrigger value="history" asChild>
                  <Link href="/dashboard/billing/history">History</Link>
                </TabsTrigger>
              </TabsList>
            </div>
          </Tabs>
        </div>
      </section>
      {children}
    </>
  )
}
