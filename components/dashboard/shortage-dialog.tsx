"use client"

import { useEffect, useState } from "react"
import UpgradeButton from "@/components/dashboard/upgrade-button"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  createCheckout,
  getPlan,
  listPacks,
  type Pack,
  type PlanInfo,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import {
  CREDIT_COSTS,
  PACK_PRICE,
  PACK_PRICE_PRO,
  PRO_LIMITS,
  PRO_LOGOS,
  PRO_PRICE,
  formatPrice,
} from "@/lib/site"

type Shortage = "credits" | "searches" | "logos"

const COPY: Record<Shortage, { title: string; text: string; pro: string }> = {
  credits: {
    title: "You are out of credits",
    text: "A re-check or a new round of names costs 1 credit.",
    pro: `${PRO_LIMITS.max_searches} searches and ${PRO_LIMITS.max_checks_per_name} checks of each name a month, and brand packs for $${PACK_PRICE_PRO}, not $${PACK_PRICE}.`,
  },
  searches: {
    title: "You are out of searches",
    text: `This month's searches are used. Another costs ${CREDIT_COSTS.search} credits.`,
    pro: `${PRO_LIMITS.max_searches} searches a month, and brand packs for $${PACK_PRICE_PRO}, not $${PACK_PRICE}.`,
  },
  logos: {
    title: "You have used this month's free logos",
    text: "Another logo costs 1 credit, and you have none left.",
    pro: `${PRO_LOGOS} new logos a month, and brand packs for $${PACK_PRICE_PRO}, not $${PACK_PRICE}.`,
  },
}

/** One way to carry on: what it is, what it costs, and the press. */
function Way({
  title,
  price,
  text,
  children,
}: {
  title: string
  price: string
  text: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3 border p-4">
      <p className="flex items-baseline justify-between gap-3 font-semibold">
        <span>{title}</span>
        <span>{price}</span>
      </p>
      <p className="text-sm text-muted-foreground">{text}</p>
      {children}
    </div>
  )
}

/**
 * The moment someone tries to spend and cannot. It only opens when a 402
 * interrupts something they just asked for, and offers the two ways to
 * carry on: Pro, unless they have it, or the smallest credit pack. Either
 * checkout returns to the exact page they were on.
 */
export default function ShortageDialog({
  open,
  kind,
  onOpenChange,
}: {
  open: boolean
  kind: Shortage
  onOpenChange: (open: boolean) => void
}) {
  const [pack, setPack] = useState<Pack | null>(null)
  const [plan, setPlan] = useState<PlanInfo | null>(null)
  const [failed, setFailed] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!open || pack || failed) return
    let cancelled = false
    Promise.all([listPacks(), getPlan().catch(() => null)])
      .then(([packs, found]) => {
        if (cancelled) return
        // The smallest pack is the right default here: the least
        // commitment at a moment of friction, and it exists whatever
        // the slugs are called.
        const pick =
          packs
            .filter((one) => one.credits > 0)
            .sort((a, b) => a.price_minor - b.price_minor)[0] ?? null
        setPlan(found)
        setPack(pick)
        if (!pick) setFailed(true)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [open, pack, failed])

  async function buy() {
    if (!pack) return
    setPending(true)
    try {
      const { checkout_url } = await createCheckout(
        pack.slug,
        `${window.location.pathname}${window.location.search}`
      )
      window.location.href = checkout_url
    } catch (error) {
      setPending(false)
      toastApiError(error, "Checkout could not start. Try again.")
    }
  }

  const copy = COPY[kind]
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>
            {copy.text} You come straight back to this page after paying.
          </DialogDescription>
        </DialogHeader>
        {failed ? (
          <p className="text-sm text-muted-foreground">
            We could not load prices right now. They are on the billing page
            when you are ready.
          </p>
        ) : !pack ? (
          <p className="animate-pulse text-sm text-muted-foreground">
            Loading prices…
          </p>
        ) : (
          <div className="space-y-3">
            {plan && plan.tier !== "pro" ? (
              <Way
                title="Pro"
                price={`${formatPrice(PRO_PRICE)} a month`}
                text={`${copy.pro} Cancel any time.`}
              >
                <UpgradeButton className="w-full" />
              </Way>
            ) : null}
            <Way
              title={pack.title}
              price={formatPrice(pack.price_minor / 100)}
              text="Paid once. They never expire."
            >
              <Button
                size="lg"
                variant={plan && plan.tier !== "pro" ? "outline" : "default"}
                className="w-full"
                disabled={pending}
                onClick={() => void buy()}
              >
                {pending ? "Redirecting…" : `Buy ${pack.title}`}
              </Button>
            </Way>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
