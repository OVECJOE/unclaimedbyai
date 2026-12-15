"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { logoutEverywhere } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"

export default function SignOutEverywhere() {
  const [pending, setPending] = useState(false)

  async function run() {
    setPending(true)
    try {
      await logoutEverywhere()
    } catch (error) {
      toastApiError(error, "Couldn't sign you out everywhere. Try again.")
      setPending(false)
      return
    }
    // A full load, so nothing rendered for the signed-in visitor survives.
    window.location.replace("/")
  }

  return (
    <div className="space-y-3">
      <div className="space-y-0.5">
        <h5 className="font-heading text-lg font-medium md:text-xl">
          Sign out everywhere
        </h5>
        <p className="text-sm text-muted-foreground">
          Ends every session on every device, this one included. API keys and
          connected apps stay as they are.
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        className="max-sm:w-full"
        disabled={pending}
        onClick={run}
      >
        {pending ? "Signing out…" : "Sign out everywhere"}
      </Button>
    </div>
  )
}
