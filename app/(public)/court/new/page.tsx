import { redirect } from "next/navigation"
import { getMeServer } from "@/lib/api-server"

export const dynamic = "force-dynamic"

export default async function NewCourtPage() {
  const user = await getMeServer().catch(() => null)
  const back = "/dashboard/court/new"
  redirect(user ? back : `/auth?next=${encodeURIComponent(back)}`)
}
