import { Badge } from "@/components/ui/badge"
import type { CheckReport } from "@/lib/api"

const LINK = "font-medium text-primary underline underline-offset-4"

/** What the App Store holds under this name, and the door to look on
 *  Google Play, which we do not search for the visitor. */
export default function AppStoreMatches({
  name,
  apps,
}: {
  name: string
  apps: CheckReport["apps"]
}) {
  const playHref = `https://play.google.com/store/search?q=${encodeURIComponent(name)}&c=apps`
  const matches = apps?.matches ?? []

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {!apps
          ? "This check ran before we looked at app stores. Run a fresh check to include them."
          : apps.status !== "ok"
            ? "We couldn't reach the App Store, so this says nothing about the name."
            : matches.length === 0
              ? "We found no app in the US App Store going by this name or one letter off it."
              : "Apps in the US App Store going by this name or close to it. One doing a similar job counts as a collision."}
      </p>

      {matches.length > 0 ? (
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

      <p className="text-sm text-muted-foreground">
        Google Play is not part of this check.{" "}
        <a
          href={playHref}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          Search Google Play yourself
        </a>
      </p>
    </div>
  )
}
