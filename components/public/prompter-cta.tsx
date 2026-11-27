"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Prompter, { type PrompterMode } from "@/components/app/prompter"
import { useTurnstile } from "@/components/public/turnstile"
import { getAnonSessionId } from "@/lib/anon"
import {
  ApiError,
  directCheck,
  generateFilledSearch,
  getMe,
  type ApiUser,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { nameToSlug } from "@/lib/utils"

/**
 * The prompter's public wiring. Signed in, an idea becomes a search and
 * lands on its report; a name goes straight to its check. Signed out,
 * the same two paths run behind Turnstile and the free limits, and land
 * on the public pages.
 */
export default function PrompterCta({
  defaultValue = "",
}: {
  defaultValue?: string
}) {
  const [pending, setPending] = useState(false)
  const [lastMode, setLastMode] = useState<PrompterMode>("name")
  // A handoff from the extension (or any deep link): ?mode=…&brief=….
  // Read once on mount from window rather than useSearchParams, so the
  // static prerender owes no Suspense boundary — then the params are
  // taken back out of the address bar so a refresh doesn't re-seed.
  const [prefill, setPrefill] = useState<{
    brief: string
    mode: PrompterMode
  } | null>(null)
  const userRef = useRef<ApiUser | null>(null)
  const router = useRouter()
  const turnstile = useTurnstile("anonymous_generate")

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const params = new URLSearchParams(window.location.search)
      const brief = params.get("brief")
      const rawMode = params.get("mode")
      const mode: PrompterMode | null =
        rawMode === "name"
          ? "name"
          : rawMode === "idea" || rawMode === "studio"
            ? "idea"
            : null
      if (brief === null && mode === null) return
      if (cancelled) return
      setPrefill({ brief: (brief ?? "").slice(0, 400), mode: mode ?? "idea" })
      params.delete("brief")
      params.delete("mode")
      const query = params.toString()
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}`
      )
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function resolveUser(): Promise<ApiUser | null> {
    if (userRef.current !== null) return userRef.current
    const user = await getMe(5000).catch(() => null)
    userRef.current = user
    return user
  }

  async function onSubmit(value: string, mode: PrompterMode) {
    setPending(true)
    setLastMode(mode)
    try {
      const user = await resolveUser()
      if (user) {
        if (mode === "name") {
          const result = await directCheck({ name: value })
          // The check page streams the run live for its owner; a
          // history entry is not created, because a check is not a
          // search.
          router.push(`/check/${nameToSlug(value)}?s=${result.search_id}`)
          return
        }
        // Idea mode's promise is names: the brief runs the naming
        // pipeline and the live report streams the results.
        const search = await generateFilledSearch({ query: value, count: 12 })
        router.push(`/dashboard/history/${search.id}`)
        return
      }
      if (mode === "name") {
        const result = await turnstile.verify((token) =>
          directCheck({
            name: value,
            anon_session_id: getAnonSessionId(),
            cf_turnstile_token: token,
          })
        )
        if (!result) {
          toast.error("The human check did not finish. Try again.")
          return
        }
        router.push(
          `/check/${nameToSlug(value)}?s=${result.search_id}&sid=${encodeURIComponent(getAnonSessionId())}`
        )
        return
      }
      // One free generation per session, then a sign-in gate. The
      // brief runs the naming pipeline and the results stream on the
      // public report page.
      const search = await turnstile.verify(
        (token) =>
          generateFilledSearch({
            query: value,
            count: 12,
            anon_session_id: getAnonSessionId(),
            cf_turnstile_token: token,
          }),
        { waitMs: 30000 }
      )
      if (!search) {
        toast.error("The human check did not finish. Try again.")
        return
      }
      router.push(
        `/results/${search.id}?sid=${encodeURIComponent(getAnonSessionId())}`
      )
    } catch (error) {
      const humanCheckFailed =
        error instanceof ApiError &&
        error.status === 403 &&
        error.message.toLowerCase().includes("human verification")
      if (humanCheckFailed) {
        // verify already waited for a human solve and resent, so a 403
        // here means the fresh token itself was refused. Re-arming the
        // widget gives the next submit something to solve.
        turnstile.reset()
        toast.error(
          "The human check did not run. Allow challenges.cloudflare.com and try again, or sign in to skip it."
        )
        return
      }
      if (
        error instanceof ApiError &&
        error.status === 403 &&
        error.message.includes("Sign in")
      ) {
        // A product limit wearing a 403: the answer is an account,
        // not another captcha.
        toast.error(error.message, {
          action: {
            label: "Sign in",
            onClick: () =>
              router.push(
                `/auth?next=${encodeURIComponent(window.location.pathname)}`
              ),
          },
        })
        return
      }
      toastApiError(error, "Something went wrong. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      <Prompter
        key={prefill ? "prefilled" : "prompter"}
        onSubmit={(value, mode) => void onSubmit(value, mode)}
        pending={pending}
        defaultValue={prefill ? prefill.brief : defaultValue}
        // The landing leads with the check, so the prompter opens ready
        // for one: a visitor from "is this name taken" can type and go.
        // A deep link's explicit mode still wins.
        defaultMode={prefill?.mode ?? "name"}
      />
      {pending ? (
        <p role="status" className="text-center text-sm text-muted-foreground">
          {lastMode === "name"
            ? "Checking that name. Domains and handles stream in as they come back."
            : "Starting your search… if a human check appears below, solve it to continue."}
        </p>
      ) : null}
      {turnstile.widget}
    </div>
  )
}
