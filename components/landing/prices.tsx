import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  FREE_SEARCHES,
  PACK_PRICE,
  PACK_PRICE_PRO,
  PLANS,
  PRO_PRICE,
  PRO_WATCH_SLOTS,
  SIGNUP_CREDITS,
  formatPrice,
} from "@/lib/site"
import { cn } from "@/lib/utils"

const cheapestCredit = Math.min(
  ...PLANS.map((plan) => plan.amount / plan.credits)
)

const PRICES = [
  {
    name: "Free",
    price: "$0",
    text: `The first check of every name, ${FREE_SEARCHES} idea searches a month, and ${SIGNUP_CREDITS} credits when you sign up.`,
    href: "/auth",
    cta: "Start free",
    ground: "border bg-card",
  },
  {
    name: "Pro",
    price: `${formatPrice(PRO_PRICE)} a month`,
    text: `More searches and logos, a watch on ${PRO_WATCH_SLOTS} names that emails you the moment one is taken, and the brand pack for $${PACK_PRICE_PRO}.`,
    href: "/pricing#plan-pro",
    cta: "See Pro",
    ground: "border border-primary bg-tint",
  },
  {
    name: "Credits",
    price: `From ${formatPrice(cheapestCredit)} each`,
    text: "Pay as you go past the free allowance. They never expire.",
    href: "/pricing#credits",
    cta: "See credit packs",
    ground: "border bg-muted/60",
  },
  {
    name: "Brand pack",
    price: `$${PACK_PRICE} a name`,
    text: "Paid once. Every file to launch the name, drawn from its logo.",
    href: "/brand-pack",
    cta: "See the brand pack",
    ground: "border border-foreground bg-foreground text-background",
  },
] as const

/** What it costs, each option once, in one row. */
export default function Prices() {
  return (
    <section className="border-t px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-6">
            <h2 className="font-heading text-5xl leading-[0.95] tracking-tight text-balance md:text-6xl lg:text-7xl">
              Checking a name is free.
            </h2>
            <p className="max-w-xl text-xl text-pretty text-muted-foreground">
              Pay only for more, or for the files to launch with.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="max-sm:w-full">
            <Link href="/pricing">Every limit, in one table</Link>
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRICES.map((option) => {
            const dark = option.name === "Brand pack"
            return (
              <article
                key={option.name}
                className={cn("flex flex-col gap-4 p-6 sm:p-8", option.ground)}
              >
                <h3 className="text-lg font-semibold">{option.name}</h3>
                <p className="font-heading text-4xl leading-none">
                  {option.price}
                </p>
                <p
                  className={cn(
                    "flex-1 text-pretty",
                    dark ? "text-background/75" : "text-muted-foreground"
                  )}
                >
                  {option.text}
                </p>
                <Link
                  href={option.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-sm font-semibold hover:underline",
                    dark ? "text-background" : "text-primary"
                  )}
                >
                  {option.cta}
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
