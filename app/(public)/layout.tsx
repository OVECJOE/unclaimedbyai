import AppHeader from "@/components/app-header"
import AppFooter from "@/components/app-footer"
import LaunchBanner from "@/components/app/launch-banner"
import ReditabCard from "@/components/app/reditab-card"

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-100 bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <LaunchBanner />
      <AppHeader />
      <main id="main-content" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <AppFooter />
      <ReditabCard />
    </div>
  )
}
