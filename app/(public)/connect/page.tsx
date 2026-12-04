import type { Metadata } from "next"
import { redirect } from "next/navigation"
import ConnectCard from "@/components/connect/connect-card"
import LetterField from "@/components/fields/letter-field"
import { getMeServer } from "@/lib/api-server"

export const metadata: Metadata = {
  title: "Connect",
  robots: { index: false, follow: false },
}

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const query = await searchParams
  const to = query.to === "telegram" ? "telegram" : "extension"
  const user = await getMeServer()
  if (!user) {
    const asked = new URLSearchParams(
      Object.entries(query).filter((entry): entry is [string, string] =>
        Boolean(entry[1])
      )
    )
    redirect(`/auth?next=${encodeURIComponent(`/connect?${asked}`)}`)
  }
  return (
    <section className="relative isolate overflow-hidden px-4 py-14 md:py-24">
      <LetterField quiet fade="both" />
      <ConnectCard
        to={to}
        email={user.email}
        redirectUri={query.redirect_uri}
        state={query.state}
      />
    </section>
  )
}
