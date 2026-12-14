import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { readShortlist } from "@/lib/shortlist-link"

export const metadata: Metadata = {
  title: "A shortlist of names",
  // A private snapshot someone chose to send: not for search engines.
  robots: { index: false, follow: false },
}

export default async function SharedShortlistPage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string }>
}) {
  const { d } = await searchParams
  const list = readShortlist(d)
  if (!list) notFound()
  const best = Math.max(...list.names.map((one) => one.score))

  return (
    <section className="px-4 py-12 md:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <header className="space-y-3">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              A shortlist someone sent you
            </p>
            <h1 className="font-heading text-4xl leading-tight text-balance md:text-5xl">
              {list.names.length} {list.names.length === 1 ? "name" : "names"}{" "}
              for this idea
            </h1>
            <p className="text-muted-foreground">{list.brief}</p>
          </header>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="max-sm:w-full">
              <Link href="/">Name your own idea</Link>
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          <ol className="divide-y border bg-card">
            {list.names.map((one) => (
              <li key={one.name}>
                <Link
                  href={`/check/${encodeURIComponent(one.name.toLowerCase())}`}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-primary/5"
                >
                  <span className="min-w-0">
                    <span
                      className={`block truncate font-heading text-2xl font-semibold ${one.score === best ? "text-primary" : ""}`}
                    >
                      {one.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {one.com === null
                        ? ".com not checked"
                        : one.com
                          ? ".com was free"
                          : ".com was taken"}
                    </span>
                  </span>
                  <span className="font-mono text-lg font-semibold tabular-nums">
                    {one.score}
                    <span className="text-sm text-muted-foreground">/100</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">
            Scores are from the day this link was made. Open a name to run a
            fresh check.
          </p>
        </div>
      </div>
    </section>
  )
}
