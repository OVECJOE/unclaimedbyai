import type { Metadata } from "next"
import { TradeLinks } from "@/components/names/trade-names"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "Business names with a free .com",
  description:
    "Names for bakeries, coffee shops, cleaning businesses, clothing brands and more. Each had a .com nobody had registered when we last asked the registry.",
  path: "/names",
})

export default function NamesPage() {
  return (
    <section className="px-4 pt-10 pb-20 md:pt-16 md:pb-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="space-y-5">
          <h1 className="font-heading text-6xl leading-[0.95] tracking-tight text-balance sm:text-7xl lg:text-8xl">
            Business names with a free .com
          </h1>
          <p className="max-w-2xl text-xl text-pretty text-muted-foreground">
            Pick your kind of business. Each page says the day we last asked the
            registry about its names.
          </p>
        </div>
        <TradeLinks />
      </div>
    </section>
  )
}
