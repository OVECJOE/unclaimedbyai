"use client"

// After the verdict: the defendant may answer it once, free, with a
// correction or new evidence (only the counts it touches are tried again), or
// come back with new evidence as an appeal, a new trial linked to this one.
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { useMedia } from "@/lib/use-media"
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

/** How far a phone's keyboard covers the page, so a pinned button stays above it. */
function useKeyboard() {
  const [covered, setCovered] = useState(0)
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return
    const fit = () => {
      const hidden = window.innerHeight - view.height - view.offsetTop
      setCovered(hidden > 120 ? hidden : 0)
    }
    fit()
    view.addEventListener("resize", fit)
    view.addEventListener("scroll", fit)
    return () => {
      view.removeEventListener("resize", fit)
      view.removeEventListener("scroll", fit)
    }
  }, [])
  return covered
}

export default function Answerback({
  courtCase,
  onCase,
}: {
  courtCase: CourtCase
  onCase: (next: CourtCase) => void
}) {
  const router = useRouter()
  const wide = useMedia("(min-width: 1024px)")
  const covered = useKeyboard()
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
        return
      }
    } catch (error) {
      toastApiError(error, "The court could not take that. Try again.")
    }
    setBusy(false)
  }

  const ready =
    mode === "rebuttal" ? !!text.trim() || files : text.trim().length >= 20

  return (
    <div className="space-y-3 border p-4">
      <p className={EYEBROW}>Think the court got it wrong?</p>
      <p className="text-sm text-muted-foreground">
        {canRebut
          ? "Correct a fact, add evidence or say what the court missed. It is free once, and only the counts it touches are tried again. Or appeal with new evidence as a new trial."
          : "You have used your rebuttal. You can still appeal with new evidence as a new trial."}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        {canRebut ? (
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => setMode("rebuttal")}
          >
            Answer the verdict
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => setMode("appeal")}
        >
          Appeal with new evidence
        </Button>
      </div>

      <Sheet
        open={mode !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setMode(null)
        }}
      >
        <SheetContent
          side={wide ? "right" : "bottom"}
          showCloseButton={false}
          className="max-h-[92dvh] gap-0 max-lg:h-[92dvh] lg:max-w-md"
          style={covered ? { bottom: covered } : undefined}
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <div
            aria-hidden
            className="mx-auto mt-2 h-1 w-10 shrink-0 bg-foreground/25 lg:hidden"
          />
          <SheetHeader className="shrink-0 gap-1 p-4">
            <p className={EYEBROW}>
              {mode === "rebuttal" ? "Free, once" : "A new trial"}
            </p>
            <SheetTitle className="font-heading text-2xl tracking-normal normal-case">
              {mode === "rebuttal"
                ? "Answer the verdict"
                : "Appeal with new evidence"}
            </SheetTitle>
            <SheetDescription>
              {mode === "rebuttal"
                ? "What did the court get wrong, or what should it see? Facts and proof count. Asking for a kinder verdict does not. Only the counts it touches are tried again."
                : "What is new since the trial? An appeal opens a new case linked to this one. The hearing is free; the trial uses a trial from your plan, or credits."}
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-4">
            <Textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={6}
              maxLength={2000}
              disabled={busy}
              placeholder={
                mode === "rebuttal"
                  ? "For example: the rival you named closed in March, here is the notice."
                  : "For example: forty shops have preordered since the trial."
              }
            />
            <p className="text-right text-xs text-muted-foreground">
              {text.length} of 2000
              {mode === "appeal" && text.trim().length < 20
                ? ", at least 20 letters"
                : ""}
            </p>
            {mode === "rebuttal" ? (
              <EvidenceTray
                courtCase={courtCase}
                onCase={onCase}
                disabled={busy}
              />
            ) : null}
          </div>
          <div className="flex shrink-0 gap-2 border-t bg-popover p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              disabled={busy}
              onClick={() => setMode(null)}
            >
              Cancel
            </Button>
            <Button
              size="lg"
              className="flex-[2]"
              disabled={busy || !ready}
              onClick={() => void send()}
            >
              {busy
                ? "Sending"
                : mode === "rebuttal"
                  ? "Send the rebuttal"
                  : "Open the appeal"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
