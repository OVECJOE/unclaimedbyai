"use client"

// The clerk at the door of the court: one paragraph about the idea, and the
// hearing begins. The court lives behind the dashboard, so the person is
// known and no human check is ever shown here.
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api"
import { openCourt, theBench, type Judge } from "@/lib/court"

const MIN_BRIEF = 20

export default function OpenCourt({
  initialBrief = "",
  initialJudge = "house",
}: {
  initialBrief?: string
  initialJudge?: string
}) {
  const router = useRouter()
  const [brief, setBrief] = useState(initialBrief)
  const [judge, setJudge] = useState(initialJudge)
  const [bench, setBench] = useState<Judge[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    theBench()
      .then(setBench)
      .catch(() => setBench([]))
  }, [])

  async function open(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const opened = await openCourt(brief, judge)
      router.push(`/dashboard/court/${opened.id}`)
    } catch (err) {
      setBusy(false)
      setError(
        err instanceof ApiError && err.message
          ? err.message
          : "The court could not open. Try again."
      )
    }
  }

  const ready = brief.trim().length >= MIN_BRIEF
  return (
    <div className="space-y-6">
      <ol className="grid gap-px border bg-border sm:grid-cols-3">
        {[
          [
            "1. The hearing",
            "Free. The clerk looks up who already builds your idea. About a minute.",
          ],
          [
            "2. The trial",
            "The prosecutor asks about three charges. You answer in your own words.",
          ],
          [
            "3. The verdict",
            "A jury votes and the judge gives a verdict, with what to do next.",
          ],
        ].map(([title, text]) => (
          <li key={title} className="space-y-1 bg-card p-4">
            <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
              {title}
            </p>
            <p className="text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <form onSubmit={open} className="space-y-6 border bg-card p-5 sm:p-8">
        <div className="space-y-2">
          <label htmlFor="court-brief" className="block font-heading text-2xl">
            Your idea, in a few sentences
          </label>
          <p className="text-sm text-muted-foreground">
            Say what it is and who it is for. The clerk reads only this.
          </p>
          <Textarea
            id="court-brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.metaKey || e.ctrlKey) &&
                ready &&
                !busy
              ) {
                e.preventDefault()
                e.currentTarget.form?.requestSubmit()
              }
            }}
            rows={5}
            maxLength={2000}
            required
            placeholder="A marketplace where farms sell the next harvest to restaurants before it is picked."
          />
          <p className="text-xs text-muted-foreground">
            Add a link to a live site or repository and the court reads it as
            evidence. It is kept in your case until you delete it, read by AI
            models to judge it, and shown to nobody unless you publish a
            dismissed case.
          </p>
          <p className="flex justify-between text-xs text-muted-foreground">
            <span>
              {ready
                ? "Ready."
                : `A little more, at least ${MIN_BRIEF} letters.`}
            </span>
            <span>{brief.length} of 2000</span>
          </p>
        </div>
        <fieldset className="space-y-3">
          <legend className="font-heading text-2xl">
            Who judges the trial
          </legend>
          <p className="text-sm text-muted-foreground">
            The house judge runs the hearing. For the trial you can pick another
            judge. A visiting judge costs 4 extra credits.
          </p>
          {bench.length === 0 ? (
            <p className="text-sm text-muted-foreground">Loading the bench.</p>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            {bench.map((one) => (
              <label
                key={one.key}
                className={`flex cursor-pointer items-start gap-3 border p-4 ${
                  judge === one.key
                    ? "border-primary bg-primary/5"
                    : "hover:bg-secondary/40"
                }`}
              >
                <input
                  type="radio"
                  name="judge"
                  value={one.key}
                  checked={judge === one.key}
                  onChange={() => setJudge(one.key)}
                  className="mt-1.5 accent-[var(--primary)]"
                />
                <span className="space-y-1">
                  <span className="block font-heading text-lg leading-snug">
                    {one.name}
                  </span>
                  {one.visiting ? (
                    <span className="block text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
                      Visiting judge, +4 credits
                    </span>
                  ) : null}
                  <span className="block text-sm text-muted-foreground">
                    {one.temperament}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="max-sm:w-full"
          disabled={busy || !ready}
        >
          {busy ? "Opening the court" : "Open the court"}
        </Button>
      </form>
    </div>
  )
}
