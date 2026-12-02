"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { useConsent } from "@/lib/consent"
import { REDITAB_LINE, REDITAB_URL } from "@/lib/reditab"

const KEY = "uba-reditab-card"
const QUIET_DAYS = 14
const DELAY_MS = 10_000
// Places where a card would get in the way of the task at hand.
const SKIP = ["/auth", "/ideas", "/pricing"]

function quiet(): boolean {
  try {
    const at = Number(localStorage.getItem(KEY))
    return at > 0 && Date.now() - at < QUIET_DAYS * 86_400_000
  } catch {
    return false
  }
}

function remember() {
  try {
    localStorage.setItem(KEY, String(Date.now()))
  } catch {}
}

// A small card in the corner, not a modal: it never blocks the page. It
// appears once the visitor has been reading for a bit (ten seconds, or half
// the page scrolled), after the cookie notice has been dealt with, and then
// stays away for two weeks.
export default function ReditabCard() {
  const pathname = usePathname()
  const consent = useConsent()
  const [ready, setReady] = useState(false)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    if (quiet()) return
    const show = () => setReady(true)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      if (max > 0 && scrollY / max > 0.5) show()
    }
    const timer = setTimeout(show, DELAY_MS)
    addEventListener("scroll", onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      removeEventListener("scroll", onScroll)
    }
  }, [])

  const skipped = SKIP.some((p) => pathname.startsWith(p))
  if (!ready || closed || !consent || skipped) return null

  function close() {
    remember()
    setClosed(true)
  }

  return (
    <aside
      aria-label="New product: Reditab"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm animate-in border bg-popover text-popover-foreground shadow-lg fade-in-0 slide-in-from-bottom-4 md:inset-x-auto md:bottom-6 md:left-6 md:mx-0"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/blog/reditab/cover.png"
        width={1920}
        height={1080}
        alt="Reditab says “I don’t know.” The words I don’t know are marked in yellow highlighter and red pen, above the Reditab logo."
        className="hidden h-auto w-full border-b sm:block"
      />
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute end-2 top-2 bg-secondary max-sm:top-1"
        onClick={close}
      >
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        <span className="sr-only">Close</span>
      </Button>
      <div className="space-y-3 p-4">
        <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
          New from the makers of UnclaimedbyAI
        </p>
        <p className="text-sm text-muted-foreground">{REDITAB_LINE}</p>
        <Button asChild className="h-10 w-full" onClick={close}>
          <a href={REDITAB_URL} target="_blank" rel="noopener">
            Visit Reditab
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
          </a>
        </Button>
      </div>
    </aside>
  )
}
