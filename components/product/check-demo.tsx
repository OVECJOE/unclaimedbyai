"use client"

import { useEffect, useRef, useState } from "react"
import ReportRows from "@/components/landing/report-rows"
import { TierBadge } from "@/components/tier-badge"
import type { Row } from "@/lib/landing-reports"
import { cn } from "@/lib/utils"

const NAME = "Vantis"

const DOMAINS: Row[] = [
  { kind: "domain", label: "vantis.com", value: "taken", tone: "taken" },
  { kind: "domain", label: "vantis.ai", value: "free", tone: "open" },
  { kind: "domain", label: "vantis.io", value: "free", tone: "open" },
  { kind: "domain", label: "vantis.co", value: "free", tone: "open" },
]
const HANDLES: Row[] = [
  { kind: "x", label: "X", value: "free", tone: "open" },
  { kind: "instagram", label: "Instagram", value: "free", tone: "open" },
  { kind: "tiktok", label: "TikTok", value: "taken", tone: "taken" },
  { kind: "github", label: "GitHub", value: "free", tone: "open" },
]
const CHATBOTS: Row[] = [
  { kind: "chatgpt", label: "ChatGPT", value: "nothing known", tone: "open" },
  { kind: "claude", label: "Claude", value: "nothing known", tone: "open" },
  {
    kind: "perplexity",
    label: "Perplexity",
    value: "nothing known",
    tone: "open",
  },
]
const APPS: Row[] = [
  { kind: "app", label: "App Store", value: "no look-alikes", tone: "open" },
]

// When each part lands, in milliseconds after the name is typed.
const STEPS = [500, 1300, 2100, 2900, 3700]
const HOLD = 8500

function Group({
  title,
  rows,
  shown,
  cycle,
}: {
  title: string
  rows: Row[]
  shown: boolean
  cycle: number
}) {
  return (
    <div className={cn("space-y-2.5", !shown && "invisible")}>
      <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {title}
      </p>
      <ReportRows key={`${cycle}-${shown}`} rows={rows} animate />
    </div>
  )
}

/**
 * The product page's opening picture: a name gets typed and the checks
 * come back one after the other, ending in a score. It plays while on
 * screen, repeats, and shows the finished result for anyone who asks for
 * less motion.
 */
export default function CheckDemo({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [typed, setTyped] = useState(NAME.length)
  const [step, setStep] = useState(STEPS.length)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timers: number[] = []
    const run = () => {
      setTyped(0)
      setStep(0)
      setCycle((current) => current + 1)
      for (let index = 1; index <= NAME.length; index++) {
        timers.push(window.setTimeout(() => setTyped(index), index * 90))
      }
      const typedBy = NAME.length * 90
      STEPS.forEach((at, index) => {
        timers.push(window.setTimeout(() => setStep(index + 1), typedBy + at))
      })
      timers.push(
        window.setTimeout(run, typedBy + STEPS[STEPS.length - 1] + HOLD)
      )
    }
    run()
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [visible])

  const done = step >= STEPS.length

  return (
    <div
      ref={ref}
      role="img"
      aria-label="A name being checked: its website addresses, usernames, chatbot answers and app stores come back with a score out of 100."
      className={cn(
        "border bg-card shadow-xl shadow-primary/15 select-none",
        className
      )}
    >
      <div className="border-b p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 border bg-background px-4 py-3">
          <span className="font-heading text-3xl leading-none">
            {NAME.slice(0, typed)}
            <span
              aria-hidden
              className="ml-0.5 inline-block h-6 w-0.5 translate-y-0.5 bg-primary motion-safe:animate-pulse"
            />
          </span>
          <span className="bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
            Check this name
          </span>
        </div>
      </div>

      <div className="grid gap-x-6 gap-y-6 p-4 sm:grid-cols-2 sm:p-6">
        <Group
          title="Websites"
          rows={DOMAINS}
          shown={step >= 1}
          cycle={cycle}
        />
        <Group
          title="Usernames"
          rows={HANDLES}
          shown={step >= 2}
          cycle={cycle}
        />
        <Group
          title="AI chatbots"
          rows={CHATBOTS}
          shown={step >= 3}
          cycle={cycle}
        />
        <Group title="Apps" rows={APPS} shown={step >= 4} cycle={cycle} />
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-4 border-t bg-sidebar p-4 sm:p-6",
          !done && "invisible"
        )}
      >
        <div className="space-y-1">
          <p className="font-heading text-2xl leading-tight">
            Good to go on .ai and .io
          </p>
          <p className="text-sm text-muted-foreground">
            The .com is taken, nothing else stands in the way.
          </p>
        </div>
        <div
          key={`${cycle}-${done}`}
          className="row-in flex shrink-0 flex-col items-center gap-1.5"
        >
          <span className="font-heading text-6xl leading-none text-primary">
            82
          </span>
          <TierBadge tier="Good" />
        </div>
      </div>
    </div>
  )
}
