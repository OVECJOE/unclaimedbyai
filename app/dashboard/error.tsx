"use client"

import ReportError from "@/components/app/report-error"

/** A failed dashboard page keeps the sidebar and offers a way home. */
export default function DashboardError(props: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <ReportError
      {...props}
      backHref="/dashboard"
      backLabel="Back to the dashboard"
    />
  )
}
