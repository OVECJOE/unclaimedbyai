"use client"

import { useEffect, useState } from "react"
import { useTurnstile } from "@/components/public/turnstile"
import { Button } from "@/components/ui/button"
import { passHumanCheck } from "@/lib/connect"

// Only the address Chrome gives an extension may be returned to.
const EXTENSION = /^https:\/\/[a-p]{32}\.chromiumapp\.org\/[A-Za-z0-9_-]*$/

/** Cloudflare's check, run here on behalf of the browser extension. */
export default function HumanCheck({ redirectUri }: { redirectUri?: string }) {
  const turnstile = useTurnstile("anonymous_generate")
  const [failed, setFailed] = useState(false)
  const [round, setRound] = useState(0)
  const back = redirectUri && EXTENSION.test(redirectUri) ? redirectUri : null
  const { waitForToken, enabled } = turnstile

  useEffect(() => {
    if (!back) return
    let stopped = false
    void (async () => {
      // There is no token to wait for until the widget is on the page, and
      // a person may need a while to tick its box.
      let token: string | null = null
      for (let tries = 0; enabled && !token && tries < 120; tries += 1) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        if (stopped) return
        token = await waitForToken(500)
      }
      if (stopped) return
      try {
        await passHumanCheck(token ?? undefined)
        window.location.assign(back)
      } catch {
        setFailed(true)
      }
    })()
    return () => {
      stopped = true
    }
  }, [back, enabled, waitForToken, round])

  return (
    <div className="mx-auto max-w-md space-y-5 border bg-background p-6 sm:p-8">
      <h1 className="font-heading text-4xl leading-tight">
        Checking you are human
      </h1>
      <p role="status" className="text-sm text-muted-foreground">
        {!back
          ? "The extension opens this page itself when it needs to."
          : failed
            ? "That did not go through. Allow challenges.cloudflare.com and try again."
            : "This closes by itself. If a box appears below, tick it."}
      </p>
      {turnstile.widget}
      {failed ? (
        <Button
          onClick={() => {
            setFailed(false)
            turnstile.reset()
            setRound((current) => current + 1)
          }}
        >
          Try again
        </Button>
      ) : null}
    </div>
  )
}
