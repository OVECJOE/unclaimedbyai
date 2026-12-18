import Link from "next/link"
import { redirect } from "next/navigation"
import UpgradeButton from "@/components/dashboard/upgrade-button"
import DashboardPrompter from "@/components/dashboard/dashboard-prompter"
import StatsRow from "@/components/dashboard/stats-row"
import ActivityChart from "@/components/dashboard/activity-chart"
import DailyNameCard from "@/components/dashboard/daily-name-card"
import OnboardingChecklist from "@/components/dashboard/onboarding-checklist"
import CourtWaiting from "@/components/dashboard/court-waiting"
import MyPacks, { type BoughtPack } from "@/components/dashboard/my-packs"
import WelcomeQuestions from "@/components/dashboard/welcome-questions"
import RecentChecks from "@/components/dashboard/recent-checks"
import DashboardPageHeader from "@/components/dashboard/page-header"
import { getMeServer, apiServer } from "@/lib/api-server"
import {
  ApiError,
  type CheckedList,
  type MeStats,
  type PlanInfo,
} from "@/lib/api"
import type { CaseList } from "@/lib/court"
import { PACK_PRICE, PACK_PRICE_PRO, PRO_LIMITS, PRO_LOGOS } from "@/lib/site"

export const dynamic = "force-dynamic"

function greeting(name: string | null, email: string): string {
  if (name) return name
  const handle = email.split("@")[0]
  return handle.charAt(0).toUpperCase() + handle.slice(1)
}

/**
 * The dashboard home: the box to check a name or an idea, the names
 * you checked most recently, your activity, and where you left off.
 * Every fetch fires together so the page paints in one pass.
 */
export default async function DashboardHomePage() {
  const [user, stats, plan, checked, cases, packs] = await Promise.all([
    getMeServer().catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }),
    apiServer<MeStats>("/api/v1/me/stats").catch((): MeStats | null => null),
    apiServer<PlanInfo>("/api/v1/plan").catch((): PlanInfo | null => null),
    apiServer<CheckedList>("/api/v1/names/checked?page_size=3").catch(
      (): CheckedList | null => null
    ),
    apiServer<CaseList>("/api/v1/courts").catch((): CaseList | null => null),
    apiServer<BoughtPack[]>("/api/v1/packs/bought").catch(
      (): BoughtPack[] => []
    ),
  ])
  if (!user) redirect("/auth")

  const isPro = plan?.tier === "pro"
  const hasActivity = Boolean(
    stats?.activity.some(
      (day) => day.searches || day.checks || day.trials || day.logos
    )
  )
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <DashboardPageHeader
          title={
            <span className="inline-flex flex-wrap items-center gap-3">
              Hello, {greeting(user.full_name, user.email)}
              <span className="border px-2 py-0.5 font-sans text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
                {isPro ? "Pro" : "Free"}
              </span>
            </span>
          }
          description="Check a name or describe an idea."
          actions={
            !isPro ? (
              <>
                <p className="max-w-64 text-sm text-muted-foreground">
                  {PRO_LIMITS.max_searches} searches and {PRO_LOGOS} logos a
                  month, alerts when a name is taken, and brand packs for $
                  {PACK_PRICE_PRO}, not ${PACK_PRICE}.
                </p>
                <UpgradeButton className="max-sm:w-full" />
              </>
            ) : null
          }
        />

        <CourtWaiting
          cases={(cases?.cases ?? []).filter((one) => one.needs_you)}
        />

        {/* The box comes first: it is what people are here to do.
            min-w-0 lets the columns shrink below their content's
            first-paint width on narrow screens. */}
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-start">
          {/* The prompter wears no card: its own bordered box is the
              surface. */}
          <div className="min-w-0 [&_form]:max-w-none">
            <DashboardPrompter />
          </div>
          <div className="min-w-0 border bg-card">
            <div className="flex items-baseline justify-between gap-3 border-b px-5 py-3">
              <h2 className="font-heading text-xl font-semibold">
                Recent name checks
              </h2>
              <Link
                href="/dashboard/watchlist?tab=browse"
                className="text-sm text-primary underline"
              >
                See all
              </Link>
            </div>
            <RecentChecks items={checked?.items ?? []} />
          </div>
        </div>

        {user.onboarded ? null : (
          <WelcomeQuestions
            name={greeting(user.full_name, user.email).slice(0, 40)}
          />
        )}

        <MyPacks packs={packs} />

        <OnboardingChecklist
          hasSearched={stats?.ever_searched ?? Boolean(stats?.searches_used)}
          hasChecked={stats?.ever_checked ?? Boolean(stats?.checks)}
        />

        {stats ? <StatsRow stats={stats} /> : null}

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div data-tour="activity" className="min-w-0 border p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold">
                Last 30 days
              </h2>
              {hasActivity ? (
                <p className="text-xs text-muted-foreground">
                  <span className="inline-block size-2 bg-primary align-middle" />{" "}
                  Searches{"  "}
                  <span className="inline-block size-2 bg-[var(--chart-2)] align-middle" />{" "}
                  Checks{"  "}
                  <span className="inline-block size-2 bg-[oklch(0.72_0.15_80)] align-middle" />{" "}
                  Trials{"  "}
                  <span className="inline-block size-2 bg-[oklch(0.65_0.15_160)] align-middle" />{" "}
                  Logos
                </p>
              ) : null}
            </div>
            <div className="mt-4">
              {!stats ? (
                <p className="text-sm text-muted-foreground">
                  Activity could not be loaded.
                </p>
              ) : hasActivity ? (
                <ActivityChart days={stats.activity} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Your searches, checks, trials and logos will be charted here.
                </p>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <DailyNameCard userKey={user.id ? String(user.id) : user.email} />
          </div>
        </div>
      </div>
    </section>
  )
}
