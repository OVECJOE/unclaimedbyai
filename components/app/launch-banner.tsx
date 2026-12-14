"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { getLaunchOffer } from "@/lib/api"
import {
  bannerDismissed,
  dismissBanner,
  rememberInvite,
  rememberRef,
} from "@/lib/launch"

const FROM: Record<string, string> = { producthunt: "Product Hunt" }

type Shown = { text: string; credits: number }

/** Shown to people who arrive from a launch link, or a friend's invite, while
 *  it is worth something: what they get, and one button to get it. Nothing is
 *  asked of anyone else. */
export default function LaunchBanner() {
  const [shown, setShown] = useState<Shown | null>(null)

  useEffect(() => {
    const code = rememberRef()
    const invite = rememberInvite()
    if ((!code && !invite) || bannerDismissed()) return
    getLaunchOffer()
      .then((offer) => {
        if (code && offer.code === code && offer.credits) {
          setShown({
            text: `Welcome from ${FROM[code] ?? "our launch"}. Sign up and get ${offer.credits} extra credits.`,
            credits: offer.credits,
          })
        } else if (invite && offer.invite_credits) {
          setShown({
            text: `A friend invited you. Sign up and get ${offer.invite_credits} extra credits.`,
            credits: offer.invite_credits,
          })
        }
      })
      .catch(() => {})
  }, [])

  if (!shown) return null
  return (
    <div className="border-b bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">{shown.text}</p>
        <div className="flex items-center gap-2">
          <Button asChild variant="secondary" className="flex-1 sm:flex-none">
            <Link href="/dashboard">Claim {shown.credits} credits</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Hide this"
            className="hover:bg-primary-foreground/10"
            onClick={() => {
              dismissBanner()
              setShown(null)
            }}
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
