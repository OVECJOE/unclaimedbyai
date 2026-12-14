"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { getLaunchOffer } from "@/lib/api"
import { bannerDismissed, dismissBanner, rememberRef } from "@/lib/launch"

const FROM: Record<string, string> = { producthunt: "Product Hunt" }

/** Shown to people who arrive from a launch link while the bonus runs: what
 *  they get, and one button to get it. Nothing is asked of anyone else. */
export default function LaunchBanner() {
  const [offer, setOffer] = useState<{
    source: string
    credits: number
  } | null>(null)

  useEffect(() => {
    const code = rememberRef()
    if (!code || bannerDismissed()) return
    getLaunchOffer()
      .then((found) => {
        if (found.code === code && found.credits) {
          setOffer({
            source: FROM[code] ?? "our launch",
            credits: found.credits,
          })
        }
      })
      .catch(() => {})
  }, [])

  if (!offer) return null
  return (
    <div className="border-b bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">
          Welcome from {offer.source}. Sign up and get {offer.credits} extra
          credits.
        </p>
        <div className="flex items-center gap-2">
          <Button asChild variant="secondary" className="flex-1 sm:flex-none">
            <Link href="/dashboard">Claim {offer.credits} credits</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Hide this"
            className="hover:bg-primary-foreground/10"
            onClick={() => {
              dismissBanner()
              setOffer(null)
            }}
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
