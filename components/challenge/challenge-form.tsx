"use client"

import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { enterChallenge, type ChallengeState } from "@/lib/challenge"
import { cn } from "@/lib/utils"

const initialState: ChallengeState = { ok: false, message: "" }

export default function ChallengeForm() {
  const [state, formAction, isPending] = useActionState(
    enterChallenge,
    initialState
  )
  const formRef = useRef<HTMLFormElement>(null)
  // Stamped with the render time so the action can spot speed-submitting
  // bots. Written in an effect because Date.now() must not run in render.
  const startedRef = useRef<HTMLInputElement>(null)
  const handled = useRef<ChallengeState | null>(null)

  const stamp = () => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
  }

  useEffect(() => {
    stamp()
  }, [])

  useEffect(() => {
    if (handled.current === state) return
    handled.current = state
    if (state.ok) {
      formRef.current?.reset()
      stamp()
    }
    if (state.message) {
      if (state.ok) toast.success(state.message)
      else toast.error(state.message)
    }
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-5 border bg-card p-5 md:p-8"
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <input type="hidden" name="started" ref={startedRef} defaultValue="" />

      <div className="space-y-2">
        <Label htmlFor="challenge-email">Email</Label>
        <Input
          id="challenge-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          maxLength={254}
          autoComplete="email"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="challenge-handle">Your X handle</Label>
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground" aria-hidden>
            @
          </span>
          <Input
            id="challenge-handle"
            name="handle"
            placeholder="yourhandle"
            maxLength={16}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="challenge-report">
          Link to your name&apos;s report page
        </Label>
        <Input
          id="challenge-report"
          name="report"
          type="url"
          placeholder="https://www.unclaimedbyai.com/check/abcd"
          maxLength={300}
          required
        />
        <p className="text-sm text-muted-foreground">
          Check your name first, then copy the address from the report page.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Checking your entry..." : "Enter the challenge"}
        </Button>
        <p className="text-sm text-muted-foreground">
          We only use your email to tell you if you win.
        </p>
      </div>
      {state.message ? (
        <p
          role={state.ok ? "status" : "alert"}
          className={cn(
            "text-sm",
            state.ok ? "text-green-700 dark:text-green-500" : "text-destructive"
          )}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
