import WatchlistTabs from "@/components/dashboard/watchlist-tabs"
import { listCheckedNames } from "@/lib/api"
import { usePlace } from "../router"
import { useLoad, Waiting } from "./parts"

export default function Watching() {
  const tab = usePlace().query.get("tab") === "browse" ? "browse" : "watching"
  const { data, error, retry } = useLoad(
    () => listCheckedNames({ watched: "0" }),
    "watchlist"
  )
  return (
    <div className="space-y-4 px-4 pt-4">
      <h1 className="font-heading text-4xl">Watchlist</h1>
      {data ? (
        <WatchlistTabs key={tab} initialChecked={data} initialTab={tab} />
      ) : (
        <Waiting error={error} retry={retry} />
      )}
    </div>
  )
}
