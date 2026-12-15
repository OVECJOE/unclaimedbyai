"use client"

import { useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowReloadHorizontalIcon,
  JusticeScale01Icon,
  Search01Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons"
import BuyButton from "@/components/dashboard/buy-button"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CREDIT_COSTS, CURRENCY_SYMBOL } from "@/lib/site"
import { cn } from "@/lib/utils"

export type PickerPack = {
  slug: string
  title: string
  credits: number
  amount: number
}

const USES = [
  {
    icon: ArrowReloadHorizontalIcon,
    title: "Re-check a name",
    note: "Catch it the day a domain or username is taken.",
    cost: CREDIT_COSTS.recheck,
    unit: "re-checks",
  },
  {
    icon: PlusSignIcon,
    title: "New round of names",
    note: "Ask for more names and say what to change.",
    cost: CREDIT_COSTS.round,
    unit: "new rounds",
  },
  {
    icon: Search01Icon,
    title: "Another search",
    note: "A fresh shortlist, checked, from a new idea.",
    cost: CREDIT_COSTS.search,
    unit: "searches",
  },
  {
    icon: JusticeScale01Icon,
    title: "Idea Court trial",
    note: "Questions, a jury and a verdict on your idea.",
    cost: CREDIT_COSTS.trial,
    unit: "trials",
  },
]

const SHOWN_TILES = 14

/**
 * Pick a pack and see what it is worth: the number of credits, one tile
 * for each, and how many of every action they cover.
 */
export default function CreditPicker({
  packs,
  signedIn,
}: {
  packs: PickerPack[]
  signedIn: boolean
}) {
  const [slug, setSlug] = useState(
    (packs[Math.floor(packs.length / 2)] ?? packs[0]).slug
  )
  const pack = packs.find((one) => one.slug === slug) ?? packs[0]
  const perCredit = pack.amount / pack.credits
  const tiles = Math.min(pack.credits, SHOWN_TILES)
  const more = pack.credits - tiles

  return (
    <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-3 border bg-card p-4 sm:p-6">
        <p className="font-heading text-3xl leading-tight">
          What {pack.credits} credits do
        </p>
        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          {USES.map((use) => (
            <div
              key={use.title}
              className="flex flex-col gap-3 border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center bg-primary/10 text-primary">
                  <HugeiconsIcon icon={use.icon} className="size-5" />
                </span>
                <span className="bg-primary/10 px-2 py-1 font-heading text-lg leading-none text-primary">
                  {use.cost} {use.cost === 1 ? "credit" : "credits"}
                </span>
              </div>
              <div>
                <p className="font-medium">{use.title}</p>
                <p className="text-sm text-muted-foreground">{use.note}</p>
              </div>
              <p className="mt-auto flex items-baseline gap-2 border-t pt-3">
                <span
                  key={`${slug}-${use.title}`}
                  className="row-in font-heading text-5xl leading-none tabular-nums"
                >
                  {Math.floor(pack.credits / use.cost)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {use.unit}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5 border border-primary/25 bg-tint p-5 sm:p-6">
        <Tabs value={slug} onValueChange={setSlug}>
          <TabsList className="w-full">
            {packs.map((one) => (
              <TabsTrigger key={one.slug} value={one.slug}>
                {one.credits}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p
              key={slug}
              className="row-in font-heading text-8xl leading-none tabular-nums"
            >
              {pack.credits}
            </p>
            <p className="mt-2 text-muted-foreground">
              credits for {CURRENCY_SYMBOL}
              {pack.amount.toFixed(2)}
            </p>
          </div>
          <span className="shrink-0 bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
            {CURRENCY_SYMBOL}
            {perCredit.toFixed(2)} each
          </span>
        </div>

        <ul
          key={slug}
          className="grid grid-cols-5 gap-2"
          aria-label={`${pack.credits} credits`}
        >
          {Array.from({ length: tiles }, (_, index) => (
            <li
              key={index}
              className="row-in flex aspect-[4/5] flex-col justify-between border border-b-2 border-b-primary/40 bg-background p-2"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <span className="size-3 bg-primary" />
              <span className="h-1 w-2/3 bg-primary/15" />
            </li>
          ))}
          {more > 0 ? (
            <li
              className="row-in flex aspect-[4/5] items-center justify-center bg-primary/10 font-heading text-xl text-primary"
              style={{ animationDelay: `${tiles * 30}ms` }}
            >
              +{more}
            </li>
          ) : null}
        </ul>

        <p className="text-muted-foreground">
          {CURRENCY_SYMBOL}
          {pack.amount.toFixed(2)} buys{" "}
          <span className="font-heading text-3xl text-foreground">
            {pack.credits}
          </span>{" "}
          re-checks. They never expire.
        </p>

        <div className={cn("mt-auto")}>
          {signedIn ? (
            <BuyButton packSlug={pack.slug} label={`Buy ${pack.title}`} />
          ) : (
            <Button asChild size="lg" className="w-full">
              <Link href={`/auth?plan=${pack.slug}`}>Get {pack.title}</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
