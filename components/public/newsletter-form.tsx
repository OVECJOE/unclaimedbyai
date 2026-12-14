"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiError, subscribeNewsletter } from "@/lib/api"
import { cn } from "@/lib/utils"

/** One field and one button for the weekly email. The reply is the same for
 *  anyone, so the form says "check your inbox" and nothing more. */
export default function NewsletterForm({
  source,
  stack = false,
  className,
}: {
  /** Where the form sits: "footer" or "result". */
  source: string
  /** Field above button at every width, for a narrow column. */
  stack?: boolean
  className?: string
}) {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle")
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setState("busy")
    setError(null)
    try {
      await subscribeNewsletter(email.trim(), source)
      setState("sent")
    } catch (caught) {
      setState("idle")
      setError(
        caught instanceof ApiError && caught.status === 429
          ? "Too many tries. Try again later."
          : "That didn't go through. Check the address and try again."
      )
    }
  }

  if (state === "sent") {
    return (
      <p className={cn("text-sm font-medium", className)} role="status">
        Check your inbox and tap the link to confirm.
      </p>
    )
  }
  return (
    <form
      onSubmit={submit}
      className={cn("space-y-2", className)}
      aria-label="Weekly email"
    >
      <div className={cn("flex flex-col gap-2", !stack && "sm:flex-row")}>
        <Input
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          aria-label="Your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={cn(!stack && "sm:min-w-64")}
        />
        <Button
          type="submit"
          disabled={state === "busy"}
          className={cn(!stack && "sm:shrink-0")}
        >
          {state === "busy" ? "Sending…" : "Send me the weekly email"}
        </Button>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
