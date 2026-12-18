"use client"

/**
 * A name's brand pack, offered where the person works on the name: bought
 * with the logo showing, or opened when they already own it.
 */
import Link from "next/link"
import { useEffect, useState } from "react"
import { shownDesign } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { toastApiError } from "@/lib/api-errors"
import { useEdit } from "@/lib/logo-edit"
import { myPacks, packPrice, startPack } from "@/lib/pack"
import {
  PACK_PRICE,
  PACK_PRICE_PRO,
  PACK_WITH_PRO,
  PRO_PRICE,
  formatPrice,
} from "@/lib/site"
import type { Design } from "@/lib/wordmark"

/** Why Pro is worth it to someone about to buy one pack: it costs less. */
export const PRO_PACK_LINE = `With Pro it is $${PACK_PRICE_PRO}. A month of Pro is ${formatPrice(PRO_PRICE)}, so both come to ${formatPrice(PACK_WITH_PRO)}, less than the pack alone.`

export default function PackOffer({
  name,
  design,
}: {
  name: string
  design: Design | null
}) {
  const shown = shownDesign(design, useEdit(name))
  const [owned, setOwned] = useState<string | null>(null)
  const [price, setPrice] = useState({ amount: PACK_PRICE, pro: false })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    myPacks(name)
      .then((found) => live && setOwned(found[0]?.id ?? null))
      .catch(() => undefined)
    packPrice()
      .then(
        (found) =>
          live && setPrice({ amount: found.amount_minor / 100, pro: found.pro })
      )
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [name])

  if (!shown) return null

  async function buy() {
    if (!shown || busy) return
    setBusy(true)
    try {
      const { checkout_url } = await startPack({ name, design: shown })
      window.location.assign(checkout_url)
    } catch (error) {
      toastApiError(error, "The checkout did not open. Try again.")
      setBusy(false)
    }
  }

  return (
    <section
      aria-label="Brand pack"
      className="grid gap-6 bg-foreground p-6 text-background sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center"
    >
      <div className="space-y-2">
        <h2 className="font-heading text-3xl leading-tight md:text-4xl">
          {owned
            ? `You own the ${name} brand pack.`
            : `Launch with ${name}: the brand pack, $${price.amount}`}
        </h2>
        <p className="max-w-3xl text-pretty text-background/80">
          {owned
            ? "Every file is drawn again from its logo each time you download it."
            : `App icons, social pictures, a brand guide and the files AI coding tools read, all made from this logo. Paid once.${price.pro ? "" : ` ${PRO_PACK_LINE}`}`}
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
        {owned ? (
          <Button asChild size="lg" className="max-sm:w-full">
            <Link href={`/pack/${owned}`}>Open your pack</Link>
          </Button>
        ) : (
          <>
            <Button
              size="lg"
              className="max-sm:w-full"
              disabled={busy}
              onClick={() => void buy()}
            >
              {busy ? "Opening checkout…" : "Get the brand pack"}
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="text-background hover:bg-background/10 hover:text-background max-sm:w-full"
            >
              <Link href="/brand-pack">See what is inside</Link>
            </Button>
          </>
        )}
      </div>
    </section>
  )
}
