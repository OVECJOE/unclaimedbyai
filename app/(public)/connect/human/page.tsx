import type { Metadata } from "next"
import HumanCheck from "@/components/connect/human-check"

export const metadata: Metadata = {
  title: "Quick check",
  robots: { index: false, follow: false },
}

export default async function HumanPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const { redirect_uri } = await searchParams
  return (
    <section className="px-4 py-14 md:py-24">
      <HumanCheck redirectUri={redirect_uri} />
    </section>
  )
}
