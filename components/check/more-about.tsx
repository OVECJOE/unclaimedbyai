"use client"

/**
 * The rest of what the check found: what chatbots say about the name, and
 * the apps already using something like it. Then keeping it: watching.
 */
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { directCheck, type CheckReport } from "@/lib/api"
import { appsSearched } from "@/lib/check-view"
import { toastApiError } from "@/lib/api-errors"
import { PRO_PRICE, PRO_WATCH_SLOTS, formatPrice } from "@/lib/site"
import { nameToSlug } from "@/lib/utils"

/** Signing up from here comes back to this name. */
const signUp = (name: string) =>
  `/auth?next=${encodeURIComponent(`/check/${nameToSlug(name)}`)}`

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
  const router = useRouter()
  const [asking, setAsking] = useState(false)

  // A check of their own asks the chatbots, and shows here as it runs.
  async function ask() {
    setAsking(true)
    try {
      const { search_id } = await directCheck({ name })
      router.push(`/check/${nameToSlug(name)}?s=${search_id}`)
    } catch (error) {
      setAsking(false)
      toastApiError(error, "Could not ask them. Try again.")
    }
  }

  if (report.chatbots !== "checked") {
    return (
      <div className="flex flex-col gap-6 border bg-card p-6 sm:p-8">
        <div className="space-y-2">
          <h3 className="font-heading text-3xl leading-tight">
            What AI chatbots say about {name}
          </h3>
          <p className="text-pretty text-muted-foreground">
            People now ask a chatbot before they search. Ask three of them
            whether they already tie {name} to a company.
          </p>
        </div>
        <ul className="divide-y border-y">
          {BOTS.map((bot) => (
            <li key={bot} className="flex items-center justify-between py-3">
              <span className="font-semibold">{bot}</span>
              <span className="text-sm text-muted-foreground">
                Not asked yet
              </span>
            </li>
          ))}
        </ul>
        {signedIn ? (
          <Button
            size="lg"
            className="w-full"
            disabled={asking}
            onClick={() => void ask()}
          >
            {asking ? "Asking them…" : "Ask them"}
          </Button>
        ) : (
          <Button asChild size="lg" className="w-full">
            <Link href={signUp(name)}>Sign up free to ask them</Link>
          </Button>
        )}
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
      ) : !appsSearched(report) ? (
        <p className="text-pretty text-muted-foreground">
          The App Store was not searched on this check, so we do not guess.
        </p>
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
                We keep checking {name} and email you the moment an address or
                username goes. Watching comes with Pro, {formatPrice(PRO_PRICE)}{" "}
                a month for up to {PRO_WATCH_SLOTS} names.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="max-sm:w-full"
            >
              <Link
                href={
                  signedIn ? "/dashboard/watchlist?tab=browse" : signUp(name)
                }
              >
                {signedIn ? `Watch ${name}` : "Sign up to watch it"}
              </Link>
            </Button>
          </div>
        </section>
      ) : null}
    </>
  )
}
