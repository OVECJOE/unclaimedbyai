import AmbientContours from "@/components/dashboard/ambient-contours"
import DashboardFooter from "@/components/dashboard/dashboard-footer"
import DashboardSidebar from "@/components/dashboard/sidebar"
import MobileHeader from "@/components/dashboard/mobile-header"
import MobileNav from "@/components/dashboard/mobile-nav"
import DashboardTour from "@/components/dashboard/tour"
import LaunchClaim from "@/components/dashboard/launch-claim"
import CommandMenuHost from "@/components/dashboard/command-menu-host"
import { headers } from "next/headers"
import { getMeServer } from "@/lib/api-server"
import { ApiError } from "@/lib/api"
import { redirect } from "next/navigation"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getMeServer().catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  })
  if (!user) {
    // The guest keeps their place: they come back to the page they asked
    // for once they have signed up.
    const path = (await headers()).get("x-path-query") ?? "/dashboard"
    redirect(`/auth?next=${encodeURIComponent(path)}`)
  }
  if (!user.onboarded) redirect("/welcome")
  return (
    <div className="min-h-screen">
      <AmbientContours />
      <DashboardSidebar user={user} />
      {/* The phone shell is a fixed bottom bar, so the content carries
          the bar's height as bottom padding rather than scrolling under
          it. Desktop clears the rail on the left instead.
          Main is a flex column and the content wrapper grows, so on a
          short page the leftover height lands above the footer, not
          below it, and the footer stays pinned to the bottom. */}
      <a
        href="#main-content"
        className="sr-only z-100 bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <main
        id="main-content"
        className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-60"
      >
        <MobileHeader user={user} />
        {/* Renders nothing; drives the spotlight tour while active. */}
        <DashboardTour />
        <LaunchClaim />
        <CommandMenuHost />
        <div className="mb-5 flex-1">{children}</div>
        <DashboardFooter />
      </main>
      <MobileNav />
    </div>
  )
}
