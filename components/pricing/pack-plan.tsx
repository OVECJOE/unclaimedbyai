"use client"

import Link from "next/link"
import { useState } from "react"
import BuyButton from "@/components/dashboard/buy-button"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSignedIn } from "@/hooks/use-signed-in"
import { CREDIT_COSTS, formatPrice, packPitch } from "@/lib/site"

export type PickerPack = {
  slug: string
  title: string
  credits: number
  amount: number
}

/**
 * The pay-as-you-go option, laid out like the two plans beside it: a
 * price, who it is for, and one button. The pack picker changes the
 * price in place.
 */
export default function PackPlan({ packs }: { packs: PickerPack[] }) {
  const signedIn = useSignedIn()
  const [slug, setSlug] = useState(
    (packs[Math.floor(packs.length / 2)] ?? packs[0]).slug
  )
  const pack = packs.find((one) => one.slug === slug) ?? packs[0]

  return (
    <>
      <div className="space-y-3">
        <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
          Pay as you go
        </h2>
        <p className="font-heading text-6xl leading-none tabular-nums">
          {formatPrice(pack.amount)}
          <span className="ms-2 font-sans text-base text-muted-foreground">
            once
          </span>
        </p>
        <p className="text-muted-foreground">{packPitch(pack.credits)}</p>
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <Tabs value={slug} onValueChange={setSlug}>
          <TabsList className="w-full" aria-label="Credit pack">
            {packs.map((one) => (
              <TabsTrigger key={one.slug} value={one.slug}>
                {one.credits} credits
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <p className="text-sm">
          {pack.credits} credits at {formatPrice(pack.amount / pack.credits)}{" "}
          each. That is {Math.floor(pack.credits / CREDIT_COSTS.search)} more
          searches, or {pack.credits} re-checks. They never expire.
        </p>
      </div>
      {signedIn ? (
        <BuyButton packSlug={pack.slug} label={`Buy ${pack.title}`} />
      ) : (
        <Button asChild size="lg" variant="outline" className="h-12 w-full">
          <Link href={`/auth?plan=${pack.slug}`}>Get {pack.title}</Link>
        </Button>
      )}
    </>
  )
}
