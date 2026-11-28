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
              onClick={() => setOpen(true)}
            >
              Compare {chosen.length > 1 ? chosen.length : ""}
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] gap-0 overflow-x-hidden overflow-y-auto p-0 sm:max-w-5xl">
          <DialogHeader className="border-b p-5 pe-16">
            <DialogTitle className="font-heading text-2xl">
              Side by side
            </DialogTitle>
            <DialogDescription>
              {best.name} scores highest at {best.score}. A higher score is not
              the only thing that matters, so read the last row too.
            </DialogDescription>
          </DialogHeader>
          <div className="relative overflow-x-auto overscroll-x-contain">
            <table
              className="w-full border-separate border-spacing-0 text-sm [&_tr>*]:border-b [&_tr>:first-child]:sticky [&_tr>:first-child]:left-0 [&_tr>:first-child]:z-10 [&_tr>:first-child]:w-28 [&_tr>:first-child]:max-w-28 [&_tr>:first-child]:border-r [&_tr>:first-child]:bg-popover sm:[&_tr>:first-child]:w-36 sm:[&_tr>:first-child]:max-w-36"
              style={{ minWidth: `${7 + chosen.length * 11}rem` }}
            >
              <thead>
                <tr>
                  <td />
                  {chosen.map((result) => (
                    <th key={result.name} className="p-4 text-left align-top">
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
                  {chosen.map((result) => (
                    <td key={result.name}>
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
                  {chosen.map((result) => (
                    <td key={result.name}>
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
                  {chosen.map((result) => (
                    <td key={result.name}>
                      <SocialAvailabilityList socials={result.socials} />
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">What chatbots think</th>
                  {chosen.map((result) => (
                    <td key={result.name}>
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
                  {chosen.map((result) => {
                    const step = nextStep(result)
                    return (
                      <td key={result.name} className={TONE[step.tone]}>
                        {step.text}
                      </td>
                    )
                  })}
                </tr>
                <tr>
                  <td />
                  {chosen.map((result) => (
                    <td key={result.name}>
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
