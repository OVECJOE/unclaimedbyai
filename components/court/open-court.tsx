"use client"

// The clerk at the door of the court: one paragraph about the idea, and the
// hearing begins.
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useTurnstile } from "@/components/public/turnstile"
import { ApiError, getMe } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { openCourt, theBench, type Judge } from "@/lib/court"

export default function OpenCourt() {
  const router = useRouter()
  const { widget, verify } = useTurnstile("open_court")
  const [brief, setBrief] = useState("")
  const [judge, setJudge] = useState("house")
  const [bench, setBench] = useState<Judge[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    theBench().then(setBench).catch(() => setBench([]))
  }, [])

  async function open(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await getMe(5000).catch(() => null)
      const opened = user
        ? await openCourt(brief, judge)
        : await verify((token) => openCourt(brief, judge, token))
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
      <fieldset className="space-y-2">
        <legend className="mb-1 font-heading text-xl">Who judges it</legend>
        <p className="text-sm text-muted-foreground">
          The hearing is judged by the house. The trial is judged by whoever
          sits here, and a visiting judge costs 4 extra credits.
        </p>
        <div className="grid gap-2">
          {bench.map((one) => (
            <label
              key={one.key}
              className={`flex cursor-pointer items-start gap-3 border p-3 ${
                judge === one.key ? "border-primary bg-primary/5" : ""
              }`}
            >
              <input
                type="radio"
                name="judge"
                value={one.key}
                checked={judge === one.key}
                onChange={() => setJudge(one.key)}
                className="mt-1"
              />
              <span>
                <span className="block font-heading text-lg leading-snug">
                  {one.name}
                  {one.visiting ? (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      visiting judge
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {one.temperament}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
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
