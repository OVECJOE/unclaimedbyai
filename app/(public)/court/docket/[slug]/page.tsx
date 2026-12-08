import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Courtroom from "@/components/court/courtroom"
import { ApiError } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import type { CourtCase } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "A dismissed case",
  description:
    "An idea the court found no case against, shown with its record and its verdict.",
}

export default async function PublicCasePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string }>
}) {
  const { slug } = await params
  const { view } = await searchParams
  let courtCase: CourtCase
  try {
    courtCase = await apiServer<CourtCase>(`/courts/docket/${encodeURIComponent(slug)}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
  return (
    <Courtroom
      initial={courtCase}
      basePath={`/court/docket/${slug}`}
      view={view}
    />
  )
}
