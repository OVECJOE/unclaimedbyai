import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Courtroom from "@/components/court/courtroom"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import { ApiError } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import type { CourtCase } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "A case in court",
}

export default async function DashboardCasePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ view?: string }>
}) {
  const { id } = await params
  const { view } = await searchParams
  let courtCase: CourtCase
  try {
    courtCase = await apiServer<CourtCase>(`/courts/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    if (error instanceof ApiError && error.status === 401) redirect("/auth")
    throw error
  }
  return (
    <Courtroom
      initial={courtCase}
      nextCase="/dashboard/court"
      basePath={`/dashboard/court/${id}`}
      view={view}
      crumbs={
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard" className="text-primary">
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/court">Idea Court</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Case No. {id}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      }
    />
  )
}
