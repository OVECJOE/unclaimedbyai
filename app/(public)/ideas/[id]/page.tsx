import type { Metadata } from "next"
import IdeaChat from "@/components/guest/idea-chat"

export const metadata: Metadata = {
  title: "Your names",
  robots: { index: false, follow: false },
}

export default async function IdeaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <IdeaChat key={id} id={id} />
}
