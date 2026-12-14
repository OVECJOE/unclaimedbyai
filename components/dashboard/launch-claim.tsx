"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { claimInvite, claimLaunchBonus } from "@/lib/api"
import { clearInvite, clearRef, storedInvite, storedRef } from "@/lib/launch"

/** Renders nothing. A signed-in visitor who came from a launch link or a
 *  friend's invite gets the credits once, here, because every way of
 *  signing in ends on this layout. */
export default function LaunchClaim() {
  useEffect(() => {
    const ref = storedRef()
    if (ref) {
      claimLaunchBonus(ref)
        .then((result) => {
          clearRef()
          if (result.granted > 0) {
            toast.success(`${result.granted} bonus credits added`, {
              description: `You have ${result.credits} credits.`,
            })
          }
        })
        .catch(() => {})
    }
    const invite = storedInvite()
    if (invite) {
      claimInvite(invite)
        .then((result) => {
          clearInvite()
          if (result.granted > 0) {
            toast.success(
              `${result.granted} credits from your friend's invite`,
              {
                description: `You have ${result.credits} credits.`,
              }
            )
          }
        })
        .catch(() => {})
    }
  }, [])
  return null
}
