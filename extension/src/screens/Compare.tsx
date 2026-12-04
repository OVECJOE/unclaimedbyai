import { useEffect, useState } from "react"
import { TierBadge } from "@/components/tier-badge"
import { Button } from "@/components/ui/button"
import { getAnonSessionId } from "@/lib/anon"
import {
  apiRequest,
  directCheck,
  getReport,
  type CheckReport,
  type SearchDetail,
} from "@/lib/api"
import { readReport } from "@/lib/report-view"
import { toTier } from "@/lib/result-mappers"
import { navigate } from "../router"

type Row = {
  name: string
  searchId?: number
  report?: CheckReport
  error?: string
}

// One check per name for as long as the panel is open, so coming back from
// a report does not spend another.
const started = new Map<string, Promise<number>>()

function start(name: string, sid?: string): Promise<number> {
  const key = `${sid ?? ""}:${name.toLowerCase()}`
  let search = started.get(key)
  if (!search) {
    search = directCheck({ name, anon_session_id: sid }).then(
      (made) => made.search_id
    )
    search.catch(() => started.delete(key))
    started.set(key, search)
  }
  return search
}

async function follow(
  name: string,
  sid: string | undefined,
  alive: () => boolean,
  show: (row: Row) => void
) {
  try {
    const searchId = await start(name, sid)
    const owner = sid ? `?anon_session_id=${sid}` : ""
    show({ name, searchId })
    for (let tries = 0; tries < 90 && alive(); tries += 1) {
      const search = await apiRequest<SearchDetail>(
        `/api/v1/searches/${searchId}${owner}`
      )
      const latest = search.names[0]?.latest_check
      if (latest) {
        show({ name, searchId, report: await getReport(latest.public_id) })
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    show({ name, searchId, error: "Still checking. Open it in a moment." })
  } catch (error) {
    show({
      name,
      error: error instanceof Error ? error.message : "The check failed.",
    })
  }
}

function facts(report: CheckReport): [string, string][] {
  const view = readReport(report)
  return [
    [
      ".com",
      view.com?.status === "available"
        ? "Free"
        : view.com?.status === "taken"
          ? "Taken"
          : "Unsure",
    ],
    ["Web addresses", `${view.free.length} of ${view.domains.length} free`],
    ["Usernames", `${view.openHandles} of ${view.countedHandles} free`],
    ["Apps", view.apps ? `${view.apps.length} found` : "Not checked"],
    [
      "Chatbots",
      view.answered
        ? `${view.knowing} of ${view.answered} know it`
        : "No answer",
    ],
  ]
}

/** Several names checked at once, best first. */
export default function Compare({
  names,
  signedIn,
}: {
  names: string[]
  signedIn: boolean
}) {
  const [rows, setRows] = useState<Record<string, Row>>({})

  useEffect(() => {
    let alive = true
    const sid = signedIn ? undefined : getAnonSessionId()
    for (const name of names) {
      void follow(
        name,
        sid,
        () => alive,
        (row) => alive && setRows((current) => ({ ...current, [name]: row }))
      )
    }
    return () => {
      alive = false
    }
  }, [names, signedIn])

  const ranked = names
    .map((name) => rows[name] ?? { name })
    .sort(
      (a, b) =>
        (b.report?.overall_score ?? -1) - (a.report?.overall_score ?? -1)
    )

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <h1 className="font-heading text-4xl">Side by side</h1>
      <ol className="space-y-3">
        {ranked.map((row) => (
          <li key={row.name} className="space-y-3 border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="min-w-0 font-heading text-2xl break-words">
                {row.name}
              </h2>
              {row.report ? (
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-lg font-semibold tabular-nums">
                    {row.report.overall_score}
                  </span>
                  <TierBadge tier={toTier(row.report.overall_risk_level)} />
                </span>
              ) : null}
            </div>
            {row.report ? (
              <dl className="grid grid-cols-[7rem_1fr] gap-y-1 text-sm">
                {facts(row.report).map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p role="status" className="text-sm text-muted-foreground">
                {row.error ?? "Checking…"}
              </p>
            )}
            {row.searchId ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigate(
                    signedIn
                      ? `/dashboard/history/${row.searchId}/results/${encodeURIComponent(row.name)}`
                      : `/check/${row.searchId}`
                  )
                }
              >
                Full report
              </Button>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  )
}
