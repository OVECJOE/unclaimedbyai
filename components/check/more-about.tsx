/**
 * The rest of what the check found: what chatbots say about the name, and
 * the apps already using something like it. Then keeping it: watching.
 */
import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import { PRO_PRICE, formatPrice } from "@/lib/site"

const BOTS = ["ChatGPT", "Claude", "Perplexity"]

function Chatbots({
  name,
  report,
  signedIn,
}: {
  name: string
  report: CheckReport
  signedIn: boolean
}) {
  if (report.chatbots !== "checked") {
    return (
      <div className="flex flex-col gap-6 border bg-card p-6 sm:p-8">
        <div className="space-y-2">
          <h3 className="font-heading text-3xl leading-tight">
            What AI chatbots say about {name}
          </h3>
          <p className="text-pretty text-muted-foreground">
            People now ask a chatbot before they search. We asked three whether
            they already tie {name} to a company.
          </p>
        </div>
        <ul className="divide-y border-y">
          {BOTS.map((bot) => (
            <li key={bot} className="flex items-center justify-between py-3">
              <span className="font-semibold">{bot}</span>
              <span className="text-sm text-muted-foreground">
                {report.chatbots === "locked"
                  ? "Answer ready"
                  : "Asked when you sign in"}
              </span>
            </li>
          ))}
        </ul>
        <Button asChild size="lg" className="w-full">
          <Link
            href={
              signedIn
                ? "#"
                : `/auth?next=${encodeURIComponent(`/check/${name.toLowerCase()}`)}`
            }
          >
            {signedIn ? "Ask them" : "Read the answers, free with an account"}
          </Link>
        </Button>
      </div>
    )
  }
  return (
    <div className="space-y-4 border bg-card p-6 sm:p-8">
      <h3 className="font-heading text-3xl leading-tight">
        What AI chatbots say about {name}
      </h3>
      <ul className="divide-y border-y">
        {report.ai.map((row) => (
          <li key={row.model ?? "model"} className="space-y-1 py-3">
            <p className="font-semibold">{row.model}</p>
            <p className="text-sm text-muted-foreground">
              {row.association ?? "Nothing known."}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Apps({ name, report }: { name: string; report: CheckReport }) {
  const matches = report.apps?.matches ?? []
  return (
    <div className="space-y-4 border bg-card p-6 sm:p-8">
      <h3 className="font-heading text-3xl leading-tight">
        Apps called something like {name}
      </h3>
      {matches.length ? (
        <ul className="divide-y border-y">
          {matches.slice(0, 5).map((app) => (
            <li
              key={app.url}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener"
                  className="font-semibold hover:underline"
                >
                  {app.title}
                </a>
                <p className="truncate text-sm text-muted-foreground">
                  {app.seller}, {app.genre.toLowerCase()}
                </p>
              </div>
              <span className="shrink-0 text-sm text-muted-foreground">
                {app.related ? "Does the same job" : "Different job"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-pretty text-muted-foreground">
          No app on the App Store goes by {name} or anything close. Nobody will
          open the wrong one by mistake.
        </p>
      )}
    </div>
  )
}

export default function MoreAbout({
  name,
  report,
  signedIn,
  keep = true,
}: {
  name: string
  report: CheckReport
  signedIn: boolean
  /** Offer watching: only for a name still worth having. */
  keep?: boolean
}) {
  return (
    <>
      <section className="border-t px-4 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-2">
          <Chatbots name={name} report={report} signedIn={signedIn} />
          <Apps name={name} report={report} />
        </div>
      </section>
      {keep ? (
        <section className="border-t px-4 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-5xl leading-[1.02] tracking-tight text-balance">
                Not ready to claim everything today?
              </h2>
              <p className="text-lg text-pretty text-muted-foreground">
                Save {name} to your account and we keep checking it. The moment
                an address or username you have not taken yet goes, you hear
                about it. Watching comes with Pro, {formatPrice(PRO_PRICE)} a
                month.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="max-sm:w-full"
            >
              <Link href={signedIn ? "/dashboard/watchlist" : "/auth"}>
                {signedIn ? `Watch ${name}` : `Save ${name}, free`}
              </Link>
            </Button>
          </div>
        </section>
      ) : null}
    </>
  )
}
