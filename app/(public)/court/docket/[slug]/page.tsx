import type { Metadata } from "next"
import { notFound } from "next/navigation"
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
  title: "A dismissed case",
  description:
    "An idea the court found no case against, shown with its record and its verdict.",
}

export default async function PublicCasePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  let courtCase: CourtCase
  try {
    courtCase = await apiServer<CourtCase>(
      `/api/v1/courts/docket/${encodeURIComponent(slug)}`
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
  return (
    <Courtroom
      initial={courtCase}
      readOnly
      crumbs={
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/" className="text-primary">
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/court/docket">The docket</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>A dismissed case</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      }
    />
  )
}
