"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GLASS } from "@/lib/glass"
import { cn } from "@/lib/utils"

const BOX = cn(
  GLASS,
  "p-3 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15"
)

/** The chat's first question, answered in the same glass box as the
 *  composer. */
export function EmailAsk({
  busy,
  onSend,
  note = "Free. No password. We also email you when your names are ready.",
  plain = false,
}: {
  busy: boolean
  onSend: (email: string) => void
  /** A plain box the width of its column, for a page section. */
  plain?: boolean
  /** The line under the field: what the address is used for. */
  note?: string
}) {
  const [email, setEmail] = useState("")
  return (
    <form
      className={cn("space-y-2", !plain && "max-w-lg")}
      onSubmit={(event) => {
        event.preventDefault()
        if (!busy) onSend(email.trim())
      }}
    >
      <div
        className={cn(
          plain
            ? "border p-3 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15"
            : BOX,
          "flex flex-col gap-3 sm:flex-row"
        )}
      >
        <Input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Your email"
          placeholder="you@yourcompany.com"
          className="border-0 px-1 md:text-base"
        />
        <Button type="submit" disabled={busy} className="gap-2">
          {busy ? "Sending…" : "Send my code"}
          {plain ? null : (
            <HugeiconsIcon icon={ArrowUpIcon} className="size-4" />
          )}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{note}</p>
    </form>
  )
}

/** Counts a wait down to zero, one second at a time. */
function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return left
}

/** Six boxes drawn over one real field, so pasting and the phone's
 *  "from Mail" suggestion both work. Sends itself on the sixth digit.
 *  Give it a new `key` to clear it and restart the wait. */
export function CodeAsk({
  busy,
  error,
  resendIn,
  onCode,
  onResend,
  onChangeEmail,
}: {
  busy: boolean
  error: string | null
  resendIn: number
  onCode: (code: string) => void
  onResend: () => void
  /** Left out where the address cannot be changed. */
  onChangeEmail?: () => void
}) {
  const [code, setCode] = useState("")
  const wait = useCountdown(resendIn)
  return (
    <div className="max-w-lg space-y-3">
      <label className="relative grid grid-cols-6 gap-2">
        <span className="sr-only">6-digit code</span>
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              GLASS,
              "flex h-14 items-center justify-center font-mono text-2xl font-semibold sm:h-16 sm:text-3xl",
              index === code.length && "border-primary ring-4 ring-primary/15"
            )}
          >
            {code[index] ?? ""}
          </span>
        ))}
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={11}
          value={code}
          readOnly={busy}
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(0, 6)
            setCode(next)
            if (next.length === 6 && next !== code) onCode(next)
          }}
          className="absolute inset-0 cursor-text text-base opacity-0"
        />
      </label>
      <p role="status" className="text-sm empty:hidden">
        {error ? (
          <span className="text-destructive">{error}</span>
        ) : busy ? (
          <span className="text-muted-foreground">Checking…</span>
        ) : null}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {onChangeEmail ? (
          <Button variant="link" className="h-auto p-0" onClick={onChangeEmail}>
            Wrong email?
          </Button>
        ) : (
          <span />
        )}
        {wait > 0 ? (
          <span className="text-muted-foreground tabular-nums">
            Send again in {wait} {wait === 1 ? "second" : "seconds"}
          </span>
        ) : (
          <Button
            variant="link"
            className="h-auto p-0"
            disabled={busy}
            onClick={onResend}
          >
            Send a new code
          </Button>
        )}
      </div>
    </div>
  )
}
