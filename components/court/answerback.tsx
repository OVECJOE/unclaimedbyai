"use client"

// After the verdict: the defendant may answer it once, free, with a
// correction or new evidence (only the counts it touches are tried again), or
// come back with new evidence as an appeal, a new trial linked to this one.
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toastApiError } from "@/lib/api-errors"
import {
  appealCase,
  makeRebuttal,
  type CourtCase,
  type CourtHistory,
} from "@/lib/court"
import { EvidenceTray } from "./files"
import { OVERALL_WORDS } from "./labels"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

/** Every trial of this idea in order, so progress can be seen. */
export function CaseHistory({ history }: { history: CourtHistory[] }) {
  if (history.length < 2 && !history.some((one) => one.versions.length > 0))
    return null
  return (
    <div className="space-y-2">
      <p className={EYEBROW}>The idea over time</p>
      <ol className="divide-y border">
        {history.flatMap((one, index) => [
          ...one.versions.map((v) => (
            <li key={`${one.id}-${v.version}`} className="p-3 text-sm">
              <span className="font-semibold">
                {OVERALL_WORDS[v.overall] ?? v.overall}
              </span>{" "}
              <span className="text-muted-foreground">
                the first verdict of {index === 0 ? "the first trial" : "trial"}{" "}
                {index + 1}, before the rebuttal
              </span>
            </li>
          )),
          <li key={one.id} className="p-3 text-sm">
            <span className="font-semibold">
              {one.needs_more
                ? "Needed more detail"
                : one.overall
                  ? (OVERALL_WORDS[one.overall] ?? one.overall)
                  : one.state === "closed"
                    ? "Case dismissed"
                    : "Under way"}
            </span>{" "}
            <span className="text-muted-foreground">
              {one.appeal ? `appeal ${index}` : "first trial"},{" "}
              {formatDate(one.created_at)}
              {one.current ? ", this case" : ""}
            </span>
            {one.current ? null : (
              <>
                {" "}
                <Link
                  href={`/dashboard/court/${one.id}`}
                  className="underline underline-offset-4"
                >
                  Open
                </Link>
              </>
            )}
          </li>,
        ])}
      </ol>
    </div>
  )
}

export default function Answerback({
  courtCase,
  onCase,
}: {
  courtCase: CourtCase
  onCase: (next: CourtCase) => void
}) {
  const router = useRouter()
  const [mode, setMode] = useState<"rebuttal" | "appeal" | null>(null)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const files = (courtCase.files ?? []).some((one) => one.state !== "failed")
  const canRebut = !!courtCase.can_rebut

  async function send() {
    setBusy(true)
    try {
      if (mode === "rebuttal") {
        onCase(await makeRebuttal(courtCase.id, text))
        setMode(null)
        setText("")
      } else {
        const next = await appealCase(courtCase.id, text)
        router.push(`/dashboard/court/${next.id}`)
      }
    } catch (error) {
      toastApiError(error, "The court could not take that. Try again.")
      setBusy(false)
      return
    }
    setBusy(false)
  }

  return (
    <div className="space-y-3 border p-4">
      <p className={EYEBROW}>Think the court got it wrong?</p>
      {mode === null ? (
        <>
          <p className="text-sm text-muted-foreground">
            {canRebut
              ? "Correct a fact, add evidence or say what the court missed. It is free once, and only the counts it touches are tried again. Or appeal with new evidence as a new trial."
              : "You have used your rebuttal. You can still appeal with new evidence as a new trial."}
          </p>
          <div className="flex flex-wrap gap-3 *:grow sm:*:grow-0">
            {canRebut ? (
              <Button
                variant="outline"
                className="in-data-court-stage:w-full max-sm:w-full"
                onClick={() => setMode("rebuttal")}
              >
                Answer the verdict
              </Button>
            ) : null}
            <Button
              variant="outline"
              className="in-data-court-stage:w-full max-sm:w-full"
              onClick={() => setMode("appeal")}
            >
              Appeal with new evidence
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {mode === "rebuttal"
              ? "What did the court get wrong, or what should it see? Facts and proof count. Asking for a kinder verdict does not."
              : "What is new since the trial? An appeal opens a new case and uses a trial from your plan, or credits."}
          </p>
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={4}
            maxLength={2000}
            disabled={busy}
            placeholder={
              mode === "rebuttal"
                ? "For example: the rival you named closed in March, here is the notice."
                : "For example: forty shops have preordered since the trial."
            }
          />
          {mode === "rebuttal" ? (
            <EvidenceTray
              courtCase={courtCase}
              onCase={onCase}
              disabled={busy}
            />
          ) : null}
          <div className="flex flex-wrap gap-3 *:grow sm:*:grow-0">
            <Button
              className="in-data-court-stage:w-full max-sm:w-full"
              disabled={
                busy ||
                (mode === "rebuttal"
                  ? !text.trim() && !files
                  : text.trim().length < 20)
              }
              onClick={() => void send()}
            >
              {busy
                ? "Sending"
                : mode === "rebuttal"
                  ? "Send the rebuttal"
                  : "Open the appeal"}
            </Button>
            <Button
              variant="outline"
              className="in-data-court-stage:w-full max-sm:w-full"
              disabled={busy}
              onClick={() => setMode(null)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
