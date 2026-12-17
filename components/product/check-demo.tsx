"use client"

import { useEffect, useRef, useState } from "react"
import {
  CheckGroup,
  CheckGroups,
  CheckVerdict,
} from "@/components/landing/check-card"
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

      <CheckGroups>
        <CheckGroup
          title="Websites"
          rows={DOMAINS}
          hidden={step < 1}
          animateKey={`${cycle}-${step >= 1}`}
        />
        <CheckGroup
          title="Usernames"
          rows={HANDLES}
          hidden={step < 2}
          animateKey={`${cycle}-${step >= 2}`}
        />
        <CheckGroup
          title="AI chatbots"
          rows={CHATBOTS}
          hidden={step < 3}
          animateKey={`${cycle}-${step >= 3}`}
        />
        <CheckGroup
          title="Apps"
          rows={APPS}
          hidden={step < 4}
          animateKey={`${cycle}-${step >= 4}`}
        />
      </CheckGroups>

      <CheckVerdict
        title="Good to go on .ai and .io"
        detail="The .com is taken, nothing else stands in the way."
        score={82}
        tier="Good"
        hidden={!done}
        animateKey={`${cycle}-${done}`}
      />
    </div>
  )
}
