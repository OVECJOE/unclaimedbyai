import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { apiServer } from "@/lib/api-server"
import type { DocketEntry } from "@/lib/court"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "The docket",
  description:
    "Cases the court dismissed: ideas the market had never heard of, with the evidence that said so.",
}

export default async function DocketPage() {
  const entries = await apiServer<DocketEntry[]>("/api/v1/courts/docket").catch(
    () => [] as DocketEntry[]
  )
  return (
    <section className="px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="space-y-4">
          <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
            Idea Court
          </p>
          <h1 className="font-heading text-4xl text-balance sm:text-5xl">
            The docket.
          </h1>
          <p className="text-lg text-muted-foreground">
            Cases the court dismissed: ideas the market had never heard of. The
            defendant chose to show each one, record and verdict, as proof for
            whoever comes next.
          </p>
        </div>
        {entries.length === 0 ? (
          <p className="border bg-card p-5">
            No dismissed case has been published yet.
          </p>
        ) : (
          <ul className="divide-y border bg-card">
            {entries.map((one) => (
              <li key={one.slug}>
                <Link href={`/court/docket/${one.slug}`} className="block p-5">
                  <span className="font-heading text-xl leading-snug">
                    {one.brief}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {one.verdict === "dismissed"
                      ? "Case dismissed"
                      : one.verdict}{" "}
                    ·{" "}
                    {new Date(one.published_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  {one.note ? (
                    <span className="mt-1 block text-sm">{one.note}</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Button size="lg" asChild>
          <Link href="/dashboard/court/new">Put your idea on trial</Link>
        </Button>
      </div>
    </section>
  )
}
