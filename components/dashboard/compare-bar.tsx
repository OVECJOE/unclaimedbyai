"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AvailabilityList } from "@/components/dashboard/availability-list"
import { SocialAvailabilityList } from "@/components/dashboard/social-icons"
import {
  aiAssociationColor,
  associationText,
  nextStep,
  tierColor,
} from "@/lib/name-results"
import type { NameResult } from "@/lib/constants"
import { cn } from "@/lib/utils"

export const COMPARE_MAX = 4

const TONE: Record<"good" | "warn" | "bad", string> = {
  good: "text-green-700 dark:text-green-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-red-700 dark:text-red-400",
}

/**
 * The shortlist bar and the side-by-side. It appears once a name is
 * ticked, offers the comparison from two names, and the comparison puts
 * what people actually weigh (score, .com, handles, chatbots, what to do)
 * in the same rows so differences read across instead of scrolling.
 */
export default function CompareBar({
  chosen,
  detailHref,
  onRemove,
  onClear,
}: {
  chosen: NameResult[]
  detailHref: (name: string) => string
  onRemove: (name: string) => void
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  /** On a phone, the one name in view. */
  const [active, setActive] = useState(0)
  const shown = chosen.length > 0
  // The chat page's composer sits at the foot too, so say how much room
  // the bar takes.
  useEffect(() => {
    const bar = barRef.current
    if (!shown || !bar) return
    const root = document.documentElement.style
    const observer = new ResizeObserver(() => {
      root.setProperty("--compare-space", `${bar.offsetHeight}px`)
    })
    observer.observe(bar)
    return () => {
      observer.disconnect()
      root.removeProperty("--compare-space")
    }
  }, [shown])
  if (!shown) return null

  const best = [...chosen].sort((a, b) => b.score - a.score)[0]
  const current = Math.min(active, chosen.length - 1)

  /** How far apart two names sit: one name column. */
  const step = () =>
    scrollerRef.current?.querySelector("thead th")?.getBoundingClientRect()
      .width ?? 0

  function show(index: number) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scrollerRef.current?.scrollTo({
      left: index * step(),
      behavior: still ? "auto" : "smooth",
    })
  }

  /** Names out of view are faded on a phone, and come up as they arrive. */
  const column = (index: number) =>
    cn(
      "max-sm:transition-opacity max-sm:duration-300",
      index !== current && "max-sm:opacity-25"
    )

  return (
    <>
      <div
        ref={barRef}
        role="region"
        aria-label="Your shortlist"
        className="fixed inset-x-0 bottom-[calc(4rem_+_env(safe-area-inset-bottom))] z-40 border-t bg-background/95 backdrop-blur-sm md:bottom-0 md:left-60"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm">
            <span className="font-medium">
              {chosen.length} {chosen.length === 1 ? "name" : "names"} on your
              shortlist
            </span>
            <span className="ml-2 hidden text-muted-foreground sm:inline">
              {chosen.length < 2
                ? "Tick one more to compare."
                : `Up to ${COMPARE_MAX} can be compared.`}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClear}>
              Clear
            </Button>
            <Button
              size="sm"
              disabled={chosen.length < 2}
              onClick={() => {
                setActive(0)
                setOpen(true)
              }}
            >
              Compare {chosen.length > 1 ? chosen.length : ""}
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          // Otherwise the first name's button takes focus, and its ring
          // reads as the selected one.
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            ;(event.target as HTMLElement).focus()
          }}
          className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] gap-0 overflow-x-hidden overflow-y-auto p-0 sm:max-w-5xl"
        >
          <DialogHeader className="border-b p-5 pe-16">
            <DialogTitle className="font-heading text-2xl">
              Side by side
            </DialogTitle>
            <DialogDescription>
              {best.name} scores highest at {best.score}. A higher score is not
              the only thing that matters, so read the last row too.
            </DialogDescription>
          </DialogHeader>
          <div
            className="grid auto-cols-fr grid-flow-col gap-1 border-b p-2 sm:hidden"
            role="group"
            aria-label="Name in view"
          >
            {chosen.map((result, index) => (
              <Button
                key={result.name}
                size="sm"
                variant={index === current ? "default" : "outline"}
                aria-pressed={index === current}
                className="min-w-0 px-2"
                onClick={() => show(index)}
              >
                <span className="truncate">{result.name}</span>
              </Button>
            ))}
          </div>
          {/* A phone shows one name beside the labels and snaps to the
              next on a swipe. */}
          <div
            ref={scrollerRef}
            onScroll={(event) => {
              const width = step()
              if (width) {
                setActive(Math.round(event.currentTarget.scrollLeft / width))
              }
            }}
            className="@container relative overflow-x-auto overscroll-x-contain max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-pl-24"
          >
            <table
              className="w-full border-separate border-spacing-0 text-sm max-sm:w-[calc(6rem_+_var(--names)_*_(100cqw_-_6rem))] max-sm:table-fixed sm:min-w-[calc(7rem_+_var(--names)_*_11rem)] [&_tr>*]:border-b [&_tr>:first-child]:sticky [&_tr>:first-child]:left-0 [&_tr>:first-child]:z-10 [&_tr>:first-child]:w-24 [&_tr>:first-child]:max-w-24 [&_tr>:first-child]:border-r [&_tr>:first-child]:bg-popover sm:[&_tr>:first-child]:w-36 sm:[&_tr>:first-child]:max-w-36"
              style={{ "--names": chosen.length } as React.CSSProperties}
            >
              <thead>
                <tr>
                  <td />
                  {chosen.map((result, index) => (
                    <th
                      key={result.name}
                      className={cn(
                        "p-4 text-left align-top max-sm:snap-start max-sm:snap-always",
                        column(index)
                      )}
                    >
                      <span className="block font-heading text-xl font-normal">
                        {result.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onRemove(result.name)
                          if (chosen.length <= 2) setOpen(false)
                        }}
                        className="mt-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                      >
                        Remove
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&_td]:p-4 [&_td]:align-top [&_th]:p-3 [&_th]:text-left [&_th]:align-top [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-muted-foreground [&_th]:uppercase sm:[&_th]:p-4 sm:[&_th]:tracking-widest">
                <tr>
                  <th scope="row">Overall</th>
                  {chosen.map((result, index) => (
                    <td key={result.name} className={column(index)}>
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "font-heading text-3xl leading-none tabular-nums",
                            result.name === best.name && "text-primary"
                          )}
                        >
                          {result.score}
                        </span>
                        <Badge className={tierColor(result.tier)}>
                          {result.tier}
                        </Badge>
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Domains</th>
                  {chosen.map((result, index) => (
                    <td key={result.name} className={column(index)}>
                      <AvailabilityList
                        name={result.name}
                        items={result.domains}
                        max={4}
                      />
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Handles</th>
                  {chosen.map((result, index) => (
                    <td key={result.name} className={column(index)}>
                      <SocialAvailabilityList socials={result.socials} />
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">What chatbots think</th>
                  {chosen.map((result, index) => (
                    <td key={result.name} className={column(index)}>
                      <Badge
                        className={aiAssociationColor(result.aiAssociation)}
                      >
                        {associationText(result.aiAssociation, "overlap")}
                      </Badge>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">What to do</th>
                  {chosen.map((result, index) => {
                    const advice = nextStep(result)
                    return (
                      <td
                        key={result.name}
                        className={cn(TONE[advice.tone], column(index))}
                      >
                        {advice.text}
                      </td>
                    )
                  })}
                </tr>
                <tr>
                  <td />
                  {chosen.map((result, index) => (
                    <td key={result.name} className={column(index)}>
                      <Button asChild size="sm" variant="outline">
                        <Link href={detailHref(result.name)}>Full report</Link>
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
