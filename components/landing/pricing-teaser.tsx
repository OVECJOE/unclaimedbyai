import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import AccountLink from "@/components/app/account-link"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import {
  CREDIT_COSTS,
  FREE_SEARCHES,
  PLANS,
  FREE_TRIALS,
  PRO_TRIALS,
  PRO_WATCH_SLOTS,
  PRO_LIMITS,
  PRO_PRICE,
  formatPrice,
  SIGNUP_CREDITS,
  FREE_LOGOS,
  PRO_LOGOS,
} from "@/lib/site"
import { cn } from "@/lib/utils"

const cheapestCredit = Math.min(
  ...PLANS.map((plan) => plan.amount / plan.credits)
)

const TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever, no card",
    pitch: "Find out if a name or an idea has a chance.",
    lines: [
      "Check any name free: on the web, in Telegram or in the extension",
      "Hear who already builds your idea, free",
      `${FREE_SEARCHES} searches a month`,
      `${FREE_TRIALS} Idea Court trials a month, with a free account`,
      `${FREE_LOGOS} original logos drawn a month`,
      "What AI chatbots say about it, with a free account",
    ],
    cta: "Start free",
    href: "/auth",
    featured: false,
  },
  {
    name: "Pro",
    price: formatPrice(PRO_PRICE),
    cadence: "a month, cancel any time",
    pitch: "Keep watch while you build.",
    lines: [
      `Watch ${PRO_WATCH_SLOTS} names and hear the moment one is taken`,
      `${PRO_LIMITS.max_searches} searches a month`,
      `${PRO_TRIALS} Idea Court trials a month`,
      `${PRO_LOGOS} original logos drawn a month`,
      `${PRO_LIMITS.max_checks_per_name} checks per name`,
    ],
    cta: "Go Pro",
    href: "/pricing",
    featured: true,
  },
  {
    name: "Credits",
    price: `from ${formatPrice(cheapestCredit)}`,
    cadence: "per credit, never expire",
    pitch: "Pay only for the depth you use.",
    lines: [
      `Extra search: ${CREDIT_COSTS.search} credits`,
      `Re-check a name: ${CREDIT_COSTS.recheck} credit`,
      `Idea Court trial past your plan: ${CREDIT_COSTS.trial} credits`,
      "Original logo past your plan: 1 credit",
      "Spend them on the site, in Telegram or in the extension",
    ],
    cta: "See packs",
    href: "/pricing#credits",
    featured: false,
  },
]

/** The price story in one glance, so nobody has to leave to find it. */
export default function PricingTeaser() {
  return (
    <section className="border-b px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHeader
          title="Free to start."
          lede={`${SIGNUP_CREDITS} credits when you sign up. The first check on every name is free.`}
        />

        <GsapReveal
          stagger={0.1}
          className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3"
        >
          {TIERS.map((tier) => (
            <article
              key={tier.name}
              data-reveal
              className={cn(
                "relative flex flex-col gap-6 p-6 sm:p-8",
                tier.featured
                  ? "bg-primary text-primary-foreground"
                  : "bg-background"
              )}
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
                  {tier.name}
                </p>
                {tier.featured ? (
                  <span className="bg-primary-foreground px-2 py-0.5 font-mono text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
                    Best value
                  </span>
                ) : null}
              </div>
              <div>
                <p className="font-heading text-5xl leading-none">
                  {tier.price}
                </p>
                <p
                  className={cn(
                    "mt-2 font-mono text-xs",
                    tier.featured
                      ? "text-primary-foreground/75"
                      : "text-muted-foreground"
                  )}
                >
                  {tier.cadence}
                </p>
              </div>
              <p className="font-heading text-xl leading-snug">{tier.pitch}</p>
              <ul
                className={cn(
                  "flex-1 space-y-2.5 border-t pt-5 text-sm",
                  tier.featured && "border-primary-foreground/25"
                )}
              >
                {tier.lines.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        tier.featured
                          ? "text-primary-foreground"
                          : "text-primary"
                      )}
                    />
                    {line}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                variant={tier.featured ? "default" : "outline"}
                className={cn(
                  "w-full",
                  tier.featured &&
                    "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                )}
              >
                {tier.name === "Free" ? (
                  <AccountLink
                    visitor={{ href: tier.href, label: tier.cta }}
                    account={{ href: "/dashboard", label: "Open dashboard" }}
                  />
                ) : (
                  <Link href={tier.href}>{tier.cta}</Link>
                )}
              </Button>
            </article>
          ))}
        </GsapReveal>
      </div>
    </section>
  )
}
