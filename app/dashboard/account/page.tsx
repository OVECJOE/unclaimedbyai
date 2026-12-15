import DashboardPageHeader from "@/components/dashboard/page-header"
import {
  ProfilePhoto,
  PreferencesForm,
  ProfileForm,
  DeleteAccount,
  SignOutEverywhere,
} from "@/components/dashboard/account"
import ApiKeysSection from "@/components/dashboard/account/api-keys-section"
import ConnectedAppsSection from "@/components/dashboard/account/connected-apps"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getMeServer, apiServer, isLoggedOut } from "@/lib/api-server"
import type { Preferences } from "@/lib/api"
import type { ConnectedApps } from "@/lib/oauth"

export const dynamic = "force-dynamic"

const TABS = [
  { value: "profile", label: "Profile" },
  { value: "notifications", label: "Notifications" },
  { value: "api", label: "API" },
  { value: "apps", label: "Apps" },
] as const

const APPS_PER_PAGE = 10

type TabValue = (typeof TABS)[number]["value"]

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; page?: string }>
}) {
  const { tab, page: pageParam } = await searchParams
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1)
  const active: TabValue = TABS.some((entry) => entry.value === tab)
    ? (tab as TabValue)
    : "profile"
  const user = await getMeServer().catch((error: unknown) => {
    if (isLoggedOut(error)) redirect("/auth")
    throw error
  })
  if (!user) redirect("/auth")

  const prefs = await apiServer<Preferences>("/api/v1/preferences").catch(
    (error: unknown) => {
      if (isLoggedOut(error)) redirect("/auth")
      throw error
    }
  )

  // Only the open tab asks, and a failure leaves the rest of the page working.
  const apps =
    active === "apps"
      ? await apiServer<ConnectedApps>(
          `/api/v1/oauth/apps?limit=${APPS_PER_PAGE}&offset=${(page - 1) * APPS_PER_PAGE}`
        ).catch((error: unknown) => {
          if (isLoggedOut(error)) redirect("/auth")
          return null
        })
      : null
  const appPages = Math.max(1, Math.ceil((apps?.total ?? 0) / APPS_PER_PAGE))
  // Disconnecting can empty the last page.
  if (apps && page > appPages)
    redirect(`/dashboard/account?tab=apps&page=${appPages}`)

  return (
    <>
      <section className="px-4 py-10">
        <div className="mx-auto max-w-7xl space-y-5">
          <DashboardPageHeader
            title="Account"
            description="Your profile, preferences and API keys."
          />
          <Tabs defaultValue={active} className="w-full min-w-0">
            {/* The tab row scrolls sideways on narrow screens instead of
                clipping. justify-start matters: the list defaults to
                justify-center, which overflows a centered row off both
                edges and makes the left cut-off unreachable by scroll.
                The triggers are flex-1, so they still spread evenly
                whenever there is room. pb-2 gives the active underline
                vertical room inside the scroll box; -mb-2 pays the
                space back. */}
            <TabsList
              variant="line"
              className="-mb-2 w-full shrink-0 [scrollbar-width:none] justify-start overflow-x-auto border-b pb-2 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {TABS.map((entry) => (
                <TabsTrigger key={entry.value} value={entry.value} asChild>
                  <Link href={`/dashboard/account?tab=${entry.value}`}>
                    {entry.label}
                  </Link>
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-10">
              <TabsContent value="profile" className="space-y-8">
                <ProfilePhoto
                  avatarUrl={user.avatar_url}
                  name={user.full_name}
                  email={user.email}
                />
                <ProfileForm fullName={user.full_name} email={user.email} />
                <Separator orientation="horizontal" />
                <SignOutEverywhere />
                <Separator orientation="horizontal" />
                <DeleteAccount />
              </TabsContent>
              <TabsContent value="notifications">
                <PreferencesForm initial={prefs} />
              </TabsContent>
              <TabsContent value="api">
                <ApiKeysSection />
              </TabsContent>
              <TabsContent value="apps">
                {apps ? (
                  <ConnectedAppsSection
                    apps={apps.apps}
                    page={page}
                    pageCount={appPages}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Your connected apps could not be loaded. Reload to try
                    again.
                  </p>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </section>
    </>
  )
}
