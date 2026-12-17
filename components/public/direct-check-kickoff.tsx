"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LiveView } from "@/components/check/live-check"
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
/** The names the check accepts, said plainly before asking: 2 to 60
 *  characters, starting with a letter or number, then letters, numbers,
 *  spaces and - . & ' only. */
export function nameProblem(name: string): string | null {
  const length = [...name].length
  if (length < 2) return "A name needs at least two characters to check."
  if (length > 60)
    return "That is longer than a name can be: 60 characters at most."
  if (!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} .&'-]*$/u.test(name)) {
    return "Names use letters, numbers, spaces and - . & ' only, and start with a letter or number."
  }
  return null
}

export default function DirectCheckKickoff({ name }: { name: string }) {
  const router = useRouter()
  const { widget, verify, reset } = useTurnstile("anonymous_check")
  const startedRef = useRef(false)
  const [failed, setFailed] = useState(false)
  const [failureDetail, setFailureDetail] = useState<string | null>(null)

  // Whether the page is still showing. Set on every run of the effect, so
  // React running it twice in development does not strand the check: the
  // request starts once, and whichever run is current takes the answer.
  const aliveRef = useRef(true)

  useEffect(() => {
    aliveRef.current = true
    if (startedRef.current) {
      return () => {
        aliveRef.current = false
      }
    }
    startedRef.current = true
    // A name the check would refuse is not sent; the page says why.
    if (nameProblem(name)) return

    async function run() {
      try {
        const user = await getMe(5000).catch(() => null)
        if (user) {
          const result = await directCheck({ name })
          if (aliveRef.current) {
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
        if (aliveRef.current) {
          router.replace(
            `/check/${nameToSlug(name)}?s=${result.search_id}&sid=${encodeURIComponent(getAnonSessionId())}`
          )
        }
      } catch (error) {
        if (!aliveRef.current) return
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
      aliveRef.current = false
    }
  }, [name, router, verify])

  const problem = nameProblem(name)
  // The same page the check runs and ends on, from the first moment.
  return (
    <>
      <LiveView
        state={{
          name,
          progress: 2,
          step: null,
          domains: [],
          socials: [],
          models: 0,
          appsDone: false,
          mark: null,
          title: problem ? `${name} cannot be checked.` : undefined,
          failed: problem
            ? problem
            : failed
              ? (failureDetail ??
                "The human check could not run. Allowing challenges.cloudflare.com for this site, or a private window, usually fixes it.")
              : null,
        }}
        action={
          problem ? (
            <Button asChild size="lg" className="max-sm:w-full">
              <Link href="/">Check another name</Link>
            </Button>
          ) : failed ? (
            <Button
              size="lg"
              className="max-sm:w-full"
              onClick={() => {
                setFailed(false)
                reset()
                startedRef.current = false
                window.location.reload()
              }}
            >
              Try again
            </Button>
          ) : undefined
        }
      />
      {widget ? (
        <div className="flex justify-center px-4 pb-12">{widget}</div>
      ) : null}
    </>
  )
}
