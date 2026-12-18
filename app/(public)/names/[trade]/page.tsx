import type { Metadata } from "next"
import { notFound } from "next/navigation"
import TradeNames from "@/components/names/trade-names"
import { comStatuses } from "@/lib/com-status"
import { pageMetadata } from "@/lib/site"
import { LISTED_ON, TRADES, tradeTitle } from "@/lib/trade-names"

// A visit more than a day after the last one asks the registry again, and
// a name someone has taken leaves the page.
export const revalidate = 86400
export const dynamicParams = false

type PageProps = { params: Promise<{ trade: string }> }

const find = (slug: string) => TRADES.find((one) => one.slug === slug)

export function generateStaticParams() {
  return TRADES.map((one) => ({ trade: one.slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const trade = find((await params).trade)
  if (!trade) return {}
  const some = trade.names.slice(0, 3).map((one) => one.name)
  return pageMetadata({
    title: tradeTitle(trade),
    description: `Names for a ${trade.business}, like ${some[0]}, ${some[1]} and ${some[2]}. Each had a .com nobody had registered when we last asked, with the date shown.`,
    path: `/names/${trade.slug}`,
  })
}

export default async function TradePage({ params }: PageProps) {
  const trade = find((await params).trade)
  if (!trade) notFound()

  const status = await comStatuses(trade.names.map((one) => one.name))
  const names = trade.names.filter((one) => status.get(one.name) !== "taken")
  // Today's date only when the registry answered for every name. Otherwise
  // the page says the day they were all last known to be free.
  const answered = names.every((one) => status.get(one.name) === "free")

  return (
    <TradeNames
      trade={{ ...trade, names }}
      askedOn={answered ? new Date() : new Date(LISTED_ON)}
    />
  )
}
