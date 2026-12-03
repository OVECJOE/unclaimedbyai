import { Badge } from "@/components/ui/badge"
import type { CheckReport, StoreApp } from "@/lib/api"

const LINK = "font-medium text-primary underline underline-offset-4"

function Store({
  store,
  matches,
  silent,
  none = "We found no app going by this name.",
  children,
}: {
  store: string
  matches: StoreApp[] | null
  /** Why there is no answer, when there is none. */
  silent: string
  /** What an empty answer is worth. */
  none?: string
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {store}
      </h3>
      <p className="text-sm text-muted-foreground">
        {!matches
          ? silent
          : matches.length === 0
            ? none
            : "Apps going by this name or close to it. One doing a similar job counts as a collision."}
      </p>
      {matches?.length ? (
        <ul className="divide-y divide-border border-y">
          {matches.map((app) => (
            <li
              key={app.url}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
            >
              <div className="min-w-0 space-y-0.5">
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-sm break-words ${LINK}`}
                >
                  {app.title}
                </a>
                <p className="text-xs text-muted-foreground">
                  {[
                    app.seller,
                    app.genre,
                    app.match === "exact" ? "same name" : "close name",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              <Badge
                className={
                  app.related
                    ? "bg-destructive/10 px-1.5 py-0.5 text-destructive"
                    : "bg-muted px-1.5 py-0.5 text-muted-foreground"
                }
              >
                {app.related ? "Collision" : "Different job"}
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </div>
  )
}

/** What the two app stores hold under this name, in the US. */
export default function AppStoreMatches({
  name,
  apps,
}: {
  name: string
  apps: CheckReport["apps"]
}) {
  return (
    <div className="space-y-6">
      <Store
        store="App Store"
        matches={apps?.status === "ok" ? apps.matches : null}
        silent={
          apps?.status === "skipped"
            ? "Skipped: app stores don’t matter much for this idea. Turn them on under What gets checked."
            : apps
              ? "We couldn’t reach the App Store, so this says nothing about the name."
              : "This check ran before we looked at app stores. Run a fresh check to include them."
        }
      />
      <Store
        store="Google Play"
        matches={apps?.play?.matches ?? null}
        silent={apps?.status === "skipped" ? "Skipped." : "Not checked yet."}
        none="Our search found no app by this name, but it can miss the biggest ones."
      >
        <a
          href={`https://play.google.com/store/search?q=${encodeURIComponent(name)}&c=apps`}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-block text-sm ${LINK}`}
        >
          Search Google Play to be sure
        </a>
      </Store>
    </div>
  )
}
