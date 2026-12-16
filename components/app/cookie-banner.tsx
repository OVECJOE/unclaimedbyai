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
      document.body.style.paddingBottom = `${banner.offsetHeight + 16}px`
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
      className="fixed inset-x-0 bottom-0 z-60 mx-auto flex items-center gap-3 border-t bg-background px-4 py-2 shadow-lg sm:inset-x-4 sm:bottom-4 sm:max-w-xl sm:gap-4 sm:border sm:py-3 md:inset-x-auto md:right-4"
    >
      <p className="flex-1 text-xs leading-5 text-muted-foreground">
        Cookies keep you signed in and count visits. No ads, no cross-site
        tracking.{" "}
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
