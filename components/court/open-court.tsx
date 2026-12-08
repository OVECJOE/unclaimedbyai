"use client"

// The clerk at the door of the court: one paragraph about the idea, and the
// hearing begins.
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useTurnstile } from "@/components/public/turnstile"
import { ApiError, getMe } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { openCourt } from "@/lib/court"

export default function OpenCourt() {
  const router = useRouter()
  const { widget, verify } = useTurnstile("open_court")
  const [brief, setBrief] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function open(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await getMe(5000).catch(() => null)
      const opened = user
        ? await openCourt(brief)
        : await verify((token) => openCourt(brief, token))
      if (!opened) {
        setBusy(false)
        return
      }
      router.push(`/court/${opened.id}`)
    } catch (err) {
      setBusy(false)
      setError(
        err instanceof ApiError && err.message
          ? err.message
          : "The court could not open. Try again."
      )
      toastApiError(err, "The court could not open. Try again.")
    }
  }

  return (
    <form onSubmit={open} className="space-y-4 border bg-card p-6 sm:p-8">
      <div className="space-y-2">
        <label htmlFor="court-brief" className="block font-heading text-xl">
          The idea, in one paragraph
        </label>
        <p className="text-sm text-muted-foreground">
          Say what it is and who it is for. The clerk reads only this.
        </p>
        <Textarea
          id="court-brief"
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          rows={5}
          maxLength={2000}
          required
          placeholder="A marketplace where farms sell the next harvest to restaurants before it is picked."
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-primary">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={busy || brief.trim().length === 0}>
          {busy ? "Opening the court" : "Open the court"}
        </Button>
        <p className="text-sm text-muted-foreground">
          The hearing is free. It names what the market already holds.
        </p>
      </div>
      {widget}
    </form>
  )
}
