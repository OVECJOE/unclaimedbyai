"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { claimLaunchBonus } from "@/lib/api"
import { clearRef, storedRef } from "@/lib/launch"

/** Renders nothing. A signed-in visitor who came from a launch link gets
 *  the bonus once, here, because every way of signing in ends on this
 *  layout. */
export default function LaunchClaim() {
  useEffect(() => {
    const code = storedRef()
    if (!code) return
    claimLaunchBonus(code)
      .then((result) => {
        clearRef()
        if (result.granted > 0) {
          toast.success(`${result.granted} bonus credits added`, {
            description: `You have ${result.credits} credits.`,
          })
        }
      })
      .catch(() => {})
  }, [])
  return null
}
