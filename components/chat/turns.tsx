"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Typed, useWriter, words } from "./stream"

export function UserTurn({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] border border-primary/20 bg-primary/10 px-4 py-3 text-base break-words">
        {children}
      </div>
    </div>
  )
}

/** A message from the product: a mark on the left, the words beside it.
 *  Follow-on messages keep the indent and drop the mark. */
export function Reply({
  children,
  mark = true,
  working = false,
}: {
  children: React.ReactNode
  mark?: boolean
  working?: boolean
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
      {/* The mark is the zero from the wordmark. */}
      <span
        aria-hidden="true"
        className={cn(
          "flex h-8 w-8 shrink-0 justify-center",
          !mark && "invisible max-sm:hidden",
          working && "animate-pulse"
        )}
      >
        <span className="block h-8 w-[22px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-8 w-auto max-w-none" />
        </span>
      </span>
      <div className="min-w-0 flex-1 space-y-3">{children}</div>
    </div>
  )
}

/** A reply's heading and explanation. `budget` is how many words of it
 *  have been written so far. */
export function Said({
  title,
  text,
  budget,
}: {
  title: string
  text: string
  budget: number
}) {
  return (
    <div className="space-y-1">
      <h2 className="font-heading text-2xl leading-tight font-semibold">
        <Typed text={title} budget={budget} />
      </h2>
      <p className="max-w-prose text-sm text-muted-foreground">
        <Typed text={text} budget={budget - words(title)} />
      </p>
    </div>
  )
}

/** A reply that writes its words first, then shows what they introduce. */
export function SaidThen({
  title,
  text,
  instant,
  children,
}: {
  title: string
  text: string
  instant: boolean
  children: React.ReactNode
}) {
  // Once shown, what follows stays, even if the words above change.
  const [shown, setShown] = useState(instant)
  const total = words(title) + words(text)
  const { written, ref } = useWriter(total, {
    instant,
    onDone: () => setShown(true),
  })
  return (
    <>
      <div ref={ref}>
        <Said title={title} text={text} budget={written} />
      </div>
      {shown ? (
        <div
          className={cn(
            "space-y-4",
            !instant &&
              "animate-in duration-500 fade-in-0 slide-in-from-bottom-2"
          )}
        >
          {children}
        </div>
      ) : null}
    </>
  )
}

export type Fact = [label: string, text: string]

export const factsCost = (rows: Fact[]) =>
  rows.reduce((sum, [, text]) => sum + words(text), 0)

export function Facts({ rows, budget }: { rows: Fact[]; budget: number }) {
  const starts = rows.map((_, index) => factsCost(rows.slice(0, index)))
  return (
    <dl className="grid gap-x-4 gap-y-2 border bg-background/80 p-4 text-sm sm:grid-cols-[9rem_1fr]">
      {rows.map(([label, text], index) =>
        budget > starts[index] ? (
          <div key={label} className="contents">
            <dt className="text-xs font-semibold tracking-wider text-primary uppercase sm:pt-0.5">
              {label}
            </dt>
            <dd className="break-words">
              <Typed text={text} budget={budget - starts[index]} />
            </dd>
          </div>
        ) : null
      )}
    </dl>
  )
}
