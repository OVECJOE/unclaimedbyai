import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import CheckRecord from "@/components/check/check-record"
import { Button } from "@/components/ui/button"
import { ApiError, getReport, type CheckReport } from "@/lib/api"
import { nameToSlug } from "@/lib/utils"

/**
 * One check, frozen: the record a brand pack's PDF points to. Anyone holding
 * the PDF can open this address and see the same result on the same date,
 * however often the name has been checked since.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function load(id: string): Promise<CheckReport> {
  if (!UUID.test(id)) notFound()
  try {
    return await getReport(id)
  } catch (error) {
    if (error instanceof ApiError && [404, 422].includes(error.status)) {
      notFound()
    }
    throw error
  }
}

/** The name checked, as it was written; read from its addresses when the
 *  report does not carry it. */
function nameOf(report: CheckReport) {
  if (report.name) return report.name
  const domain = report.domains[0]?.domain ?? report.socials[0]?.handle ?? ""
  return domain.split(".")[0]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const report = await load(id)
  const name = nameOf(report)
  return {
    title: `Record of the check on ${name}`,
    // A record is for the person holding it, not for search.
    robots: { index: false, follow: false },
  }
}

export default async function RecordPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const report = await load(id)
  const name = nameOf(report)
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-12 md:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-lg text-pretty">
          This record is frozen. Later checks of {name} never change it.
        </p>
        <Button asChild variant="outline" className="max-sm:w-full">
          <Link href={`/check/${nameToSlug(name)}`}>
            See {name} as it is today
          </Link>
        </Button>
      </div>
      <CheckRecord name={name} report={report} />
    </main>
  )
}
