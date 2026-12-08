import { redirect } from "next/navigation"
import { getMeServer } from "@/lib/api-server"

export const dynamic = "force-dynamic"

export default async function CasePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await getMeServer().catch(() => null)
  const back = `/dashboard/court/${encodeURIComponent(id)}`
  redirect(user ? back : `/auth?next=${encodeURIComponent(back)}`)
}
