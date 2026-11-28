import type { Metadata } from "next"
import IdeaChat from "@/components/guest/idea-chat"

export const metadata: Metadata = {
  title: "Your names",
  robots: { index: false, follow: false },
}

export default async function IdeaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const { id } = await params
  const query = await searchParams
  return (
    <IdeaChat
      key={id}
      id={id}
      filters={{
        availableOnly: query.available === "1",
        sort: query.sort || "overall-score-high-to-low",
        q: query.q || undefined,
      }}
    />
  )
}
