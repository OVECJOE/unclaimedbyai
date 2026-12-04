import { SearchResultCard } from "@/components/dashboard/search-result-card"
import { Button } from "@/components/ui/button"
import { listSearches } from "@/lib/api"
import { toCardProps } from "@/lib/dashboard-data"
import { navigate, openOnSite } from "../router"
import { useLoad, Waiting } from "./parts"

export default function History() {
  const { data, error, retry } = useLoad(() => listSearches(1, 20), "history")
  if (!data) return <Waiting error={error} retry={retry} />
  return (
    <div className="px-4 pt-4">
      <h1 className="font-heading text-4xl">History</h1>
      {data.items.length ? (
        <div className="divide-y">
          {data.items.map((item) => (
            <SearchResultCard key={item.id} {...toCardProps(item)} />
          ))}
        </div>
      ) : (
        <div className="space-y-3 pt-4">
          <p className="text-sm text-muted-foreground">No searches yet.</p>
          <Button onClick={() => navigate("/dashboard")}>Start a search</Button>
        </div>
      )}
      {data.total > data.items.length ? (
        <Button
          variant="link"
          className="my-3 px-0"
          onClick={() => openOnSite("/dashboard/history")}
        >
          See all {data.total} on the website
        </Button>
      ) : null}
    </div>
  )
}
