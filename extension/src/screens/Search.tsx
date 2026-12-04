import LiveSearch from "@/components/dashboard/live-search"
import {
  getSearchHeader,
  getSearchResults,
  getSearchSummary,
  listWatches,
} from "@/lib/api"
import { useLoad, Waiting } from "./parts"

const SORT = "overall-score-high-to-low"

/** The site's own conversation, as the dashboard shows it. */
export default function Search({ id }: { id: number }) {
  const { data, error, retry } = useLoad(
    () =>
      Promise.all([
        getSearchHeader(id),
        getSearchSummary(id),
        getSearchResults(id, { sort: SORT }),
        listWatches().catch(() => null),
      ]),
    `search:${id}`
  )
  if (!data) return <Waiting error={error} retry={retry} />
  const [header, summary, results, watches] = data
  return (
    <LiveSearch
      key={id}
      searchId={id}
      availableOnly={false}
      sort={SORT}
      homeHref="/dashboard"
      homeLabel="Home"
      historyHref="/dashboard/history"
      initialWatched={Object.fromEntries(
        (watches?.items ?? []).map((item) => [item.name, item.id])
      )}
      initialHeader={header}
      initialSummary={summary}
      initialItems={results.items}
      initialPending={results.pending}
    />
  )
}
