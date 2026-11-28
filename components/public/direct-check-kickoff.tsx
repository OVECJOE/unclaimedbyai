"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useTurnstile } from "@/components/public/turnstile"
import { getAnonSessionId } from "@/lib/anon"
import { directCheck, getMe, ApiError } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { nameToSlug } from "@/lib/utils"

/**
 * First visit to a name nobody has checked: start the free check
 * immediately and swap to the live view on the same URL, signed in or
 * not. A signed-in caller needs no session id — the cookie resolves
 * their own check server-side.
 */
export default function DirectCheckKickoff({ name }: { name: string }) {
  const router = useRouter()
  const { widget, verify, reset } = useTurnstile("anonymous_check")
  const startedRef = useRef(false)
  const [failed, setFailed] = useState(false)
  const [failureDetail, setFailureDetail] = useState<string | null>(null)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    let cancelled = false

    async function run() {
      try {
        const user = await getMe(5000).catch(() => null)
        if (user) {
          const result = await directCheck({ name })
          if (!cancelled) {
            router.replace(`/check/${nameToSlug(name)}?s=${result.search_id}`)
          }
          return
        }
        // `verify` sends with the pre-solved token when one exists and,
        // on a 403, waits for the human to actually clear the widget it
        // just surfaced before resending. No token means no request.
        const result = await verify((token) =>
          directCheck({
            name,
            anon_session_id: getAnonSessionId(),
            cf_turnstile_token: token,
          })
        )
        if (!result) {
          // The visitor left before solving the check, or the widget
          // could not load at all.
          setFailed(true)
          return
        }
        if (!cancelled) {
          router.replace(
            `/check/${nameToSlug(name)}?s=${result.search_id}&sid=${encodeURIComponent(getAnonSessionId())}`
          )
        }
      } catch (error) {
        if (cancelled) return
        setFailed(true)
        // The API's own reason (spent allowance, credits, outage) is
        // more useful than any blanket explanation.
        setFailureDetail(
          error instanceof ApiError && error.message ? error.message : null
        )
        toastApiError(error, "The check could not start. Try again.")
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [name, router, verify])

  return (
    <div className="mx-auto max-w-prose space-y-4 border bg-card p-8 sm:p-10 sm:text-center">
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        {failed ? "Couldn't start" : "Checking now"}
      </p>
      <p className="font-heading text-4xl text-balance break-words">{name}</p>
      {failed ? (
        <>
          {failureDetail ? (
            <p className="text-sm text-muted-foreground">
              The check could not start. This usually means the human check
              could not run, which happens when a browser extension or privacy
              setting blocks Cloudflare. Nothing was charged.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Try allowlisting{" "}
              <span className="font-mono">challenges.cloudflare.com</span> for
              this site, or opening this page in a private window, then reload.
            </p>
          )}
          <Button
            onClick={() => {
              setFailed(false)
              reset()
              startedRef.current = false
              window.location.reload()
            }}
          >
            Try again
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" role="status">
            We&apos;re looking up the website address, the social usernames, and
            what chatbots already say about it. The first check on a name is
            free and usually takes under a minute.
          </p>
          <div
            className="mx-auto h-1.5 w-full max-w-xs overflow-hidden bg-muted"
            role="progressbar"
            aria-label={`Checking ${name}`}
          >
            <span className="block h-full w-1/3 animate-pulse bg-primary" />
          </div>
        </>
      )}
      {widget}
    </div>
  )
}
