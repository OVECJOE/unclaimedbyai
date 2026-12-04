import LiveSearch from "@/components/dashboard/live-search"
import IdeaChat from "@/components/guest/idea-chat"
import { Button } from "@/components/ui/button"
import { getAnonSessionId } from "@/lib/anon"
import { getSearchHeader, getSearchResults, getSearchSummary } from "@/lib/api"
import { useLoad, Waiting } from "./parts"

const SORT = "overall-score-high-to-low"

/** The website's own email-code chat. */
export function Idea({ id }: { id: string }) {
  return (
    <IdeaChat key={id} id={id} filters={{ availableOnly: false, sort: SORT }} />
  )
}

/** One name checked without an account, as the public check page shows it. */
export function Check({ id }: { id: number }) {
  const sid = getAnonSessionId()
  const { data, error, retry } = useLoad(
    () =>
      Promise.all([
        getSearchHeader(id, sid),
        getSearchSummary(id, sid),
        getSearchResults(id, { sort: SORT, anonSessionId: sid }),
      ]),
    `check:${id}`
  )
  if (!data) return <Waiting error={error} retry={retry} />
  const [header, summary, results] = data
  return (
    <div className="px-4 py-4">
      <LiveSearch
        key={id}
        searchId={id}
        sid={sid}
        availableOnly={false}
        sort={SORT}
        homeHref="/"
        homeLabel="Home"
        initialHeader={header}
        initialSummary={summary}
        initialItems={results.items}
        initialPending={results.pending}
      />
    </div>
  )
}

/** Signing up in the chat makes the account; this connects the panel to it. */
export function Ready({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="space-y-4 p-4">
      <h1 className="font-heading text-4xl">Your account is ready</h1>
      <p className="text-sm text-muted-foreground">
        Press Connect once and your names are here and in your dashboard.
      </p>
      <Button size="lg" className="w-full" onClick={onSignIn}>
        Connect
      </Button>
    </div>
  )
}
