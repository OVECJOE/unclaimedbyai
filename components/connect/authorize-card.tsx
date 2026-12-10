"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { answerSignIn, type PendingSignIn } from "@/lib/oauth"

/** The one question before an app learns who you are. Someone who has said
 *  yes before is sent straight on. */
export default function AuthorizeCard({
  request,
  pending,
}: {
  request: string
  pending: PendingSignIn
}) {
  const [busy, setBusy] = useState(false)
  const [stuck, setStuck] = useState(false)
  const straight = pending.granted && !pending.sign_in_again

  const answer = useCallback(
    async (choice: "approve" | "deny") => {
      setBusy(true)
      try {
        const { redirect_to } = await answerSignIn(request, choice)
        window.location.assign(redirect_to)
      } catch (error) {
        toastApiError(error, "Couldn't continue. Try again.")
        setBusy(false)
        setStuck(true)
      }
    },
    [request]
  )

  const sent = useRef(false)
  useEffect(() => {
    if (!straight || sent.current) return
    sent.current = true
    const timer = setTimeout(() => void answer("approve"), 0)
    return () => clearTimeout(timer)
  }, [straight, answer])

  async function signInAgain() {
    setBusy(true)
    try {
      await logout()
    } catch (error) {
      toastApiError(error, "Couldn't continue. Try again.")
      setBusy(false)
      return
    }
    const back = `/authorize?r=${encodeURIComponent(request)}`
    window.location.replace(`/auth?next=${encodeURIComponent(back)}`)
  }

  const title = pending.sign_in_again
    ? `Sign in again for ${pending.app}`
    : straight && !stuck
      ? `Taking you back to ${pending.app}`
      : `Continue to ${pending.app}?`

  return (
    <div
      data-field-avoid
      className="mx-auto max-w-md space-y-5 border bg-background p-6 sm:p-8"
    >
      <h1 className="font-heading text-4xl leading-tight">{title}</h1>
      <p className="text-muted-foreground">
        You are signed in as{" "}
        <span className="break-words text-foreground">{pending.email}</span>.
      </p>

      {pending.sign_in_again ? (
        <>
          <p className="text-sm text-muted-foreground">
            {pending.app} wants to be sure it is you before it goes on.
          </p>
          <Button
            size="lg"
            className="w-full"
            disabled={busy}
            onClick={() => void signInAgain()}
          >
            Sign in again
          </Button>
        </>
      ) : straight && !stuck ? null : (
        <>
          <dl className="divide-y border-y text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{pending.app} will see</dt>
              <dd className="text-right">
                {pending.name ? "Your name and email" : "Your email"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">It will not see</dt>
              <dd className="text-right">Your searches, credits or payments</dd>
            </div>
          </dl>
          <div className="space-y-2">
            <Button
              size="lg"
              className="w-full"
              disabled={busy}
              onClick={() => void answer("approve")}
            >
              {busy ? "Continuing…" : "Continue"}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="w-full"
              disabled={busy}
              onClick={() => void answer("deny")}
            >
              Cancel
            </Button>
          </div>
        </>
      )}
      <p className="text-xs text-muted-foreground">
        You can disconnect apps any time in your account settings.
      </p>
    </div>
  )
}
