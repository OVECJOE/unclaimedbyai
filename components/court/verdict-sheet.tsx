"use client"

// The verdict on a phone, as a bottom sheet over the room. It opens at a peek:
// the verdict, one line, how each count went, and the one button that matters,
// pinned. Drag it up (or tap a tab) for the rest, one section at a time, so
// nothing is a long scroll and the room is never lost.
import { useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CourtCase, CourtVerdict } from "@/lib/court"
import { cn } from "@/lib/utils"
import Answerback, { CaseHistory } from "./answerback"
import {
  countTitle,
  handoff,
  OVERALL_WORDS,
  VERDICT_MEANING,
  VERDICT_WORDS,
} from "./labels"
import Spoken from "./spoken"
import { Checks, Dissent, Rebuttal, Split, TONE, Weight } from "./verdict"

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

const TABS = [
  ["verdict", "Verdict"],
  ["counts", "Counts"],
  ["next", "To do"],
  ["answer", "Answer"],
] as const

type Tab = (typeof TABS)[number][0]

export default function VerdictSheet({
  courtCase,
  verdict,
  brief,
  nextCase,
  readOnly,
  onCase,
  extra,
}: {
  courtCase: CourtCase
  verdict: CourtVerdict
  brief: string
  nextCase: string
  readOnly: boolean
  onCase: (next: CourtCase) => void
  /** Anything else the case can do, such as publishing it. */
  extra?: React.ReactNode
}) {
  const [full, setFull] = useState(false)
  const [tab, setTab] = useState<Tab>("verdict")
  const start = useRef<number | null>(null)
  const dismissed = verdict.overall === "dismissed"
  const blocked = verdict.overall === "guilty"
  const tabs = TABS.filter(([key]) => key !== "answer" || !readOnly)

  // A drag on the handle opens or closes the sheet; a tap flips it.
  function release(y: number) {
    if (start.current === null) return
    const moved = y - start.current
    start.current = null
    if (moved < -24) setFull(true)
    else if (moved > 24) setFull(false)
    else setFull((was) => !was)
  }

  return (
    <section
      aria-label="The verdict"
      className={cn(
        "absolute inset-x-0 bottom-0 flex flex-col border-t-2 border-primary bg-card shadow-[0_-12px_32px_-12px] shadow-primary/40 transition-[height] duration-300 motion-reduce:transition-none",
        full ? "h-[92%]" : "h-[46%]"
      )}
    >
      <button
        type="button"
        aria-label={
          full ? "Show less of the verdict" : "Show all of the verdict"
        }
        aria-expanded={full}
        className="flex h-7 w-full shrink-0 touch-none items-center justify-center"
        onPointerDown={(event) => {
          start.current = event.clientY
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerUp={(event) => release(event.clientY)}
        onPointerCancel={() => (start.current = null)}
      >
        <span aria-hidden className="h-1 w-10 bg-foreground/25" />
      </button>

      <div className="shrink-0 space-y-2 px-4 pb-3">
        <p className={EYEBROW}>The verdict</p>
        <h2
          className={cn(
            "font-heading leading-none text-balance",
            full ? "text-3xl" : "text-4xl"
          )}
        >
          {OVERALL_WORDS[verdict.overall] ?? verdict.overall}
        </h2>
        {full ? null : verdict.note ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {verdict.note}
          </p>
        ) : null}
        <ul className="flex gap-1.5">
          {verdict.counts.map((count) => (
            <li
              key={count.count}
              className={cn(
                "min-w-0 flex-1 border px-1.5 py-1 text-center",
                TONE[count.verdict]
              )}
            >
              <span className="block text-[0.5625rem] font-semibold tracking-widest uppercase">
                Count {count.count}
              </span>
              <span className="block truncate text-xs font-semibold">
                {VERDICT_WORDS[count.verdict] ?? count.verdict}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {full ? (
        <Tabs
          value={tab}
          onValueChange={(next) => setTab(next as Tab)}
          className="min-h-0 flex-1 gap-0"
        >
          <TabsList
            variant="line"
            className="h-11 w-full shrink-0 border-y p-0"
          >
            {tabs.map(([key, label]) => (
              <TabsTrigger
                key={key}
                value={key}
                className="px-1 text-[0.6875rem]"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <TabsContent value="verdict" className="space-y-4 p-4">
              {verdict.note ? (
                <Spoken
                  text={verdict.note}
                  className="font-heading text-lg leading-snug"
                />
              ) : null}
              <Rebuttal verdict={verdict} />
              {verdict.professional && verdict.professional.length > 0 ? (
                <div className="space-y-1 border p-3 text-sm">
                  <p className={EYEBROW}>Ask a professional</p>
                  <ul className="space-y-1">
                    {verdict.professional.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    The court gives an opinion on the idea, never professional
                    advice.
                  </p>
                </div>
              ) : null}
              <Checks verdict={verdict} />
            </TabsContent>

            <TabsContent value="counts" className="divide-y">
              {verdict.counts.map((count) => (
                <div key={count.count} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-heading text-base leading-snug">
                      Count {count.count}: {countTitle(count)}
                    </p>
                    <span
                      className={cn(
                        "shrink-0 border px-2 py-0.5 text-[0.625rem] font-semibold tracking-widest uppercase",
                        TONE[count.verdict]
                      )}
                    >
                      {VERDICT_WORDS[count.verdict] ?? count.verdict}
                    </span>
                  </div>
                  <Spoken
                    text={count.why || VERDICT_MEANING[count.verdict]}
                    className="text-sm"
                  />
                  <Weight count={count} />
                  <Split verdict={verdict} count={count.count} />
                  <Dissent verdict={verdict} count={count.count} />
                </div>
              ))}
            </TabsContent>

            <TabsContent value="next" className="space-y-4 p-4">
              {verdict.orders && verdict.orders.length > 0 ? (
                <ol className="divide-y border">
                  {verdict.orders.map((one, index) => (
                    <li key={one.order} className="flex gap-3 p-3">
                      <span className="font-heading text-xl leading-none text-primary">
                        {index + 1}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="font-semibold">
                          {index === 0 ? "Do this first: " : ""}
                          {one.order}
                        </p>
                        {one.time ? (
                          <p className="text-sm text-muted-foreground">
                            Takes about {one.time}.
                          </p>
                        ) : null}
                        {one.success ? (
                          <p className="text-sm text-muted-foreground">
                            It worked if: {one.success}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <ol className="divide-y border">
                  {verdict.sentence.map((line, index) => (
                    <li key={line} className="flex gap-3 p-3">
                      <span className="font-heading text-xl leading-none text-primary">
                        {index + 1}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              )}
              {verdict.first_why ? (
                <p className="text-sm text-muted-foreground">
                  {verdict.first_why}
                </p>
              ) : null}
              {extra}
              {readOnly ? null : blocked ? (
                <p className="text-sm text-muted-foreground">
                  The court found the charges stand. Work through what to do
                  next, then put the sharper idea on trial. Naming comes after
                  an idea survives.
                </p>
              ) : (
                <Button variant="outline" className="w-full" asChild>
                  <Link href={handoff(brief)}>Now give it a name</Link>
                </Button>
              )}
            </TabsContent>

            {readOnly ? null : (
              <TabsContent value="answer" className="space-y-4 p-4">
                <CaseHistory history={courtCase.history ?? []} />
                <Answerback courtCase={courtCase} onCase={onCase} />
              </TabsContent>
            )}
          </div>
        </Tabs>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-end">
          <div className="flex shrink-0 gap-1 px-4 pb-1">
            {tabs.slice(1).map(([key, label]) => (
              <Button
                key={key}
                variant="ghost"
                size="sm"
                className="flex-1 text-[0.6875rem]"
                onClick={() => {
                  setTab(key)
                  setFull(true)
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="flex shrink-0 gap-2 border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {readOnly ? (
          <Button size="lg" className="w-full" asChild>
            <Link href="/dashboard/court/new">Put your own idea on trial</Link>
          </Button>
        ) : (
          <>
            {dismissed ? (
              <Button size="lg" variant="outline" className="flex-1" asChild>
                <Link href={handoff(brief)}>Give it a name</Link>
              </Button>
            ) : null}
            <Button size="lg" className="flex-1" asChild>
              <Link href={nextCase}>
                {dismissed ? "Another idea" : "Put another idea on trial"}
              </Link>
            </Button>
          </>
        )}
      </div>
    </section>
  )
}
