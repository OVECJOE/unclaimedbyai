import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Courtroom from "@/components/court/courtroom"
import { ApiError } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import type { CourtCase } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "A case in court",
  robots: { index: false, follow: false },
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let courtCase: CourtCase
  try {
    courtCase = await apiServer<CourtCase>(`/courts/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
  return <Courtroom initial={courtCase} />
}
