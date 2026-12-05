"use client"

import { useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import Link from "next/link"
import { TierBadge } from "@/components/tier-badge"
import { TONE } from "@/components/public/section-header"
import ReportRows from "@/components/landing/report-rows"
import { Button } from "@/components/ui/button"
import { type Row, type Specimen } from "@/lib/landing-reports"
import { cn } from "@/lib/utils"

const CYCLE_MS = 6500

function scoreTone(score: number): string {
  if (score >= 80) return TONE.open
  if (score >= 60) return "text-primary"
  if (score >= 40) return TONE.warn
  return TONE.taken
}

function Column({
  title,
  source,
  rows,
  offset,
}: {
  title: string
  source: string
  rows: Row[]
  offset: number
}) {
  return (
    <div className="flex flex-col gap-3 bg-background p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-heading text-xl">{title}</p>
        <p className="font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
          {source}
        </p>
      </div>
      <ReportRows rows={rows} offset={offset} animate />
    </div>
  )
}

/**
 * The landing's centrepiece: real reports you can flip through. The
 * page only mounts it when there are real public checks to show. It
 * cycles by itself while on screen and stops the moment someone picks
 * a name.
 */
export default function VerdictSpecimen({
  specimens,
}: {
  /** Real checks from the API. Never empty. */
  specimens: Specimen[]
}) {
  const items = specimens
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const specimen = items[active]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!auto || !visible) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(
      () => setActive((current) => (current + 1) % items.length),
      CYCLE_MS
    )
    return () => window.clearInterval(id)
  }, [auto, visible, items.length])

  // Nothing real to show: the pages hide the section, and this is the backstop.
  if (!specimen) return null

  return (
    <div ref={ref} className="overflow-hidden border border-border bg-border">
      {/* Window bar */}
      <div className="flex items-center justify-between gap-3 border-b bg-sidebar px-4 py-2.5">
        <p className="truncate text-sm text-muted-foreground">
          Checked by people like you
        </p>
        {specimen.checkedAt ? (
          <p className="hidden shrink-0 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase sm:block">
            {new Date(specimen.checkedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        ) : null}
      </div>

      <div className="grid gap-px md:grid-cols-[14rem_1fr]">
        {/* Picker */}
        <div
          role="tablist"
          aria-label="Recently checked names"
          className="flex gap-px overflow-x-auto bg-border md:flex-col"
        >
          {items.map((item, index) => {
            const selected = index === active
            return (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="specimen-panel"
                onClick={() => {
                  setAuto(false)
                  setActive(index)
                }}
                className={cn(
                  "relative flex min-w-36 flex-1 items-center justify-between gap-3 px-4 py-3 text-start transition-colors md:min-w-0 md:flex-none md:py-4",
                  selected
                    ? "bg-primary/5 text-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted/50"
                )}
              >
                {selected ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-primary md:hidden"
                  />
                ) : null}
                <span className="font-heading text-lg">{item.name}</span>
                <span
                  className={cn(
                    "font-mono text-sm tabular-nums",
                    scoreTone(item.score)
                  )}
                >
                  {item.score}
                </span>
                {selected && auto && visible ? (
                  <span
                    aria-hidden
                    key={`progress-${active}`}
                    className="absolute bottom-0 left-0 h-0.5 bg-primary/40 motion-safe:animate-[uba-progress_6.5s_linear_both] md:hidden"
                  />
                ) : null}
              </button>
            )
          })}
          <div aria-hidden className="hidden flex-1 bg-background md:block" />
        </div>

        {/* Report */}
        <div
          id="specimen-panel"
          role="tabpanel"
          aria-live="polite"
          className="relative flex flex-col gap-px bg-border"
        >
          <div
            key={`scan-${active}`}
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden motion-reduce:hidden"
          >
            <div className="scan-line absolute inset-y-0 w-1/2" />
          </div>

          <div className="flex flex-col gap-4 bg-background p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
            <div className="space-y-2">
              <TierBadge tier={specimen.tier} />
              <p
                key={specimen.name}
                className="row-in font-heading text-5xl leading-none sm:text-6xl"
              >
                {specimen.name}
              </p>
              <p className="text-muted-foreground">{specimen.verdict}</p>
            </div>
            <div className="flex items-baseline gap-1 sm:flex-col sm:items-end sm:gap-0">
              <p
                className={cn(
                  "font-heading text-6xl leading-none tabular-nums sm:text-7xl",
                  scoreTone(specimen.score)
                )}
              >
                {specimen.score}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {specimen.partial ? "partial, no chatbots" : "out of 100"}
              </p>
            </div>
          </div>

          <div
            key={specimen.name}
            className="grid gap-px sm:grid-cols-2 xl:grid-cols-4"
          >
            <Column
              title="Website addresses"
              source="Checked live"
              rows={specimen.domains}
              offset={0}
            />
            <Column
              title="Social usernames"
              source="4 checked, 1 link"
              rows={specimen.handles}
              offset={2}
            />
            <Column
              title="What chatbots say"
              source={specimen.partial ? "Free account" : "3 asked"}
              rows={specimen.ai}
              offset={4}
            />
            <Column
              title="App Store"
              source="US store"
              rows={specimen.apps}
              offset={6}
            />
          </div>

          {specimen.href ? (
            <div className="flex justify-end bg-sidebar p-4 sm:px-6">
              <Button variant="outline" size="sm" asChild>
                <Link href={specimen.href}>
                  See the full report
                  <HugeiconsIcon icon={ArrowUpRight01Icon} />
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
