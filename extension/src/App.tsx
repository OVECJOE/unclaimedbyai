import { useCallback, useEffect, useMemo, useState } from "react"
import { Logout01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"
import MobileNav from "@/components/dashboard/mobile-nav"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { getMe, type ApiUser } from "@/lib/api"
import { takeNotices, loadApiKey } from "./api"
import { restore, signIn, signOut, watchSignOut } from "./auth"
import Logo from "./Logo"
import { navigate, usePlace } from "./router"
import Compare from "./screens/Compare"
import History from "./screens/History"
import Home from "./screens/Home"
import Report from "./screens/Report"
import Search from "./screens/Search"
import { Check, Idea, Ready } from "./screens/Visitor"
import Watching from "./screens/Watching"

function Screen({
  signedIn,
  onSignIn,
}: {
  signedIn: boolean
  onSignIn: () => void
}) {
  const { path, query } = usePlace()
  const compared = useMemo(() => query.getAll("name"), [query])
  const report = path.match(/^\/dashboard\/history\/(\d+)\/results\/([^/]+)$/)
  const search = path.match(/^\/dashboard\/history\/(\d+)$/)
  if (path === "/compare") {
    return <Compare names={compared} signedIn={signedIn} />
  }
  const idea = path.match(/^\/ideas\/([\w-]+)$/)
  const check = path.match(/^\/check\/(\d+)$/)
  if (idea) return <Idea id={idea[1]} />
  if (check) return <Check id={Number(check[1])} />
  if (!signedIn) {
    // The chat's sign-up sends to one of these.
    const joined =
      path === "/welcome" ||
      path.startsWith("/dashboard/history/") ||
      query.has("brief")
    return joined && path !== "/" ? (
      <Ready onSignIn={onSignIn} />
    ) : (
      <Home signedIn={false} />
    )
  }
  if (report) {
    return (
      <Report
        searchId={Number(report[1])}
        name={decodeURIComponent(report[2])}
      />
    )
  }
  if (search) return <Search id={Number(search[1])} />
  if (path === "/dashboard/history") return <History />
  if (path === "/dashboard/watchlist") return <Watching />
  return <Home signedIn />
}

export default function App() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [me, setMe] = useState<ApiUser | null>(null)
  const { path, version } = usePlace()

  useEffect(() => {
    watchSignOut(() => {
      setSignedIn(false)
      setMe(null)
      navigate("/dashboard")
    })
    void restore().then(setSignedIn)
  }, [])

  useEffect(() => {
    if (!signedIn) return
    void getMe().then(setMe, () => {})
    // Opening the panel counts as seeing the badge.
    void loadApiKey().then(async (key) => {
      if (key) await takeNotices(key).catch(() => {})
    })
  }, [signedIn, path, version])

  // Something sent from a page lands on the home screen.
  useEffect(() => {
    const changed = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string
    ) => {
      if (area === "session" && changes.selection?.newValue) {
        navigate("/dashboard")
      }
    }
    chrome.storage.onChanged.addListener(changed)
    return () => chrome.storage.onChanged.removeListener(changed)
  }, [])

  const start = useCallback(() => {
    signIn().then(
      () => setSignedIn(true),
      (error: unknown) =>
        toast.error(
          error instanceof Error ? error.message : "Sign-in did not finish."
        )
    )
  }, [])

  if (signedIn === null) return null

  return (
    <div className="pb-16">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-md">
        <button type="button" onClick={() => navigate("/dashboard")}>
          <Logo />
        </button>
        {signedIn ? (
          <div className="flex items-center gap-2">
            {me ? (
              <span className="text-xs whitespace-nowrap text-muted-foreground">
                {me.searches_left} searches, {me.credits} credits
              </span>
            ) : null}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Sign out"
              title="Sign out"
              onClick={() =>
                void signOut().then(() => {
                  setSignedIn(false)
                  setMe(null)
                  navigate("/dashboard")
                })
              }
            >
              <HugeiconsIcon icon={Logout01Icon} />
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={start}>
            Sign in
          </Button>
        )}
      </header>
      <main>
        <Screen signedIn={signedIn} onSignIn={start} />
      </main>
      {signedIn ? <MobileNav /> : null}
      <Toaster position="top-center" />
    </div>
  )
}
