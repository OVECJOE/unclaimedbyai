"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useConsent, writeConsent, type ConsentChoice } from "@/lib/consent"

const EMPTY_SUBSCRIBE = () => () => {}

export default function CookieBanner() {
  const stored = useConsent()
  const [dismissed, setDismissed] = useState<ConsentChoice | null>(null)
  const mounted = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  )
  const bannerRef = useRef<HTMLDivElement>(null)
  const choice = dismissed ?? stored

  useEffect(() => {
    const root = document.documentElement.style
    if (!mounted || choice) {
      document.body.style.paddingBottom = ""
      return
    }
    const banner = bannerRef.current
    if (!banner) return
    const observer = new ResizeObserver(() => {
      document.body.style.paddingBottom = `${banner.offsetHeight + 24}px`
      // Anything pinned to the foot of the page sits above the notice.
      root.setProperty("--cookie-space", `${banner.offsetHeight + 24}px`)
    })
    observer.observe(banner)
    return () => {
      observer.disconnect()
      document.body.style.paddingBottom = ""
      root.removeProperty("--cookie-space")
    }
  }, [mounted, choice])

  function decide(value: ConsentChoice) {
    writeConsent(value)
    setDismissed(value)
  }

  if (!mounted || choice) return null

  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-4 bottom-4 z-60 mx-auto flex max-w-xl items-center gap-4 border bg-background px-4 py-3 shadow-lg md:inset-x-auto md:right-4"
    >
      <p className="flex-1 text-xs leading-5 text-muted-foreground">
        We use cookies to keep you signed in and to count visits, with no ads
        and no cross-site tracking.{" "}
        <Link href="/privacy#cookies" className="text-primary underline">
          Details
        </Link>
      </p>
      <Button size="sm" onClick={() => decide("accepted")}>
        OK
      </Button>
    </div>
  )
}
