// Who is already selling the idea: each rival named, linked to its own
// website, with a line on what it does, so the defendant can see the other
// side of the fight before it starts. No outside images are loaded: the
// mark beside a name is its first letter.
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import WebsiteFavicon from "@/components/blog/website-favicon"
import { SCALES, type Rival } from "@/lib/court"
import { cn } from "@/lib/utils"

export function rivalsOf(payload: Record<string, unknown>): Rival[] {
  const raw = payload.rivals
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (one): one is Rival =>
      !!one &&
      typeof (one as Rival).name === "string" &&
      typeof (one as Rival).does === "string"
  )
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

export default function RivalList({
  rivals,
  limit,
  wide = false,
}: {
  rivals: Rival[]
  limit?: number
  /** Two columns, for a card with room. The side column stays one. */
  wide?: boolean
}) {
  const shown = limit ? rivals.slice(0, limit) : rivals
  return (
    <ul
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] gap-px border bg-border",
        wide && "sm:grid-cols-[repeat(2,minmax(0,1fr))]"
      )}
    >
      {shown.map((rival, index) => (
        <li key={rival.name} className="flex gap-3 bg-card p-3">
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center border bg-background"
          >
            {rival.url ? (
              <WebsiteFavicon url={rival.url} size={28} />
            ) : (
              <span className="font-heading text-xl">
                {rival.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              {rival.url ? (
                <a
                  href={rival.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-w-0 items-center gap-1 font-semibold underline-offset-4 hover:underline"
                >
                  <span className="truncate">{rival.name}</span>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className="size-3.5 shrink-0"
                  />
                  <span className="sr-only">(opens {host(rival.url)})</span>
                </a>
              ) : (
                <span className="truncate font-semibold">{rival.name}</span>
              )}
              {rival.url ? (
                <span className="max-w-[45%] shrink-0 truncate font-mono text-[0.6875rem] text-muted-foreground">
                  {host(rival.url)}
                </span>
              ) : null}
            </div>
            <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
              No. {index + 1}
              {rival.scale && SCALES[rival.scale]
                ? `, ${SCALES[rival.scale]}`
                : ""}
            </p>
            {rival.does ? (
              <p className="text-sm leading-snug text-muted-foreground">
                {rival.does}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
