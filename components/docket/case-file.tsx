import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  CheckmarkCircle02Icon,
  HelpCircleIcon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import RivalList, { rivalsOf } from "@/components/court/rivals"
import Spoken, { RivalsProvider } from "@/components/court/spoken"
import {
  ROLES,
  ROLE_TONE,
  VERDICT_WORDS,
  countTitle,
  handoff,
  splitParts,
} from "@/components/court/labels"
import type { CourtCase, CourtVerdict, VerdictCount, Rival } from "@/lib/court"
import { cn } from "@/lib/utils"
import { shownOn } from "./case-card"

const CONFIDENCE = { low: 1, medium: 2, high: 3 } as const

const VERDICT_STYLE: Record<string, { chip: string; bar: string }> = {
  dismissed: { chip: "bg-primary/10 text-primary", bar: "bg-primary" },
  not_proven: {
    chip: "bg-muted text-muted-foreground",
    bar: "bg-foreground/30",
  },
  guilty: { chip: "bg-destructive/10 text-destructive", bar: "bg-destructive" },
}

const HELD: Record<string, string> = {
  dismissed: "Does not hold",
  not_proven: "Not proven",
  guilty: "Proven",
}

const EYEBROW =
  "font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase"

function Section({
  title,
  lede,
  children,
}: {
  title: string
  lede?: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-5">
      <div className="space-y-2">
        <h2 className="font-heading text-3xl leading-tight sm:text-4xl">
          {title}
        </h2>
        {lede ? (
          <p className="max-w-2xl text-muted-foreground">{lede}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

function CountCard({
  count,
  verdict,
}: {
  count: VerdictCount
  verdict: CourtVerdict
}) {
  const style = VERDICT_STYLE[count.verdict] ?? VERDICT_STYLE.not_proven
  const parts = splitParts(verdict.split, count.count)
  const total = parts?.reduce((sum, one) => sum + one.votes, 0) ?? 0
  const level = count.confidence ? CONFIDENCE[count.confidence] : 0
  return (
    <article className="grid gap-5 border bg-card p-5 sm:grid-cols-[5rem_1fr] sm:p-7">
      <span className="font-heading text-6xl leading-none text-primary sm:text-7xl">
        {count.count}
      </span>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
            {countTitle(count)}
          </h3>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold",
              style.chip
            )}
          >
            <HugeiconsIcon
              icon={
                count.verdict === "dismissed"
                  ? CheckmarkCircle02Icon
                  : count.verdict === "guilty"
                    ? Cancel01Icon
                    : HelpCircleIcon
              }
              className="size-3.5"
            />
            {HELD[count.verdict] ?? VERDICT_WORDS[count.verdict]}
          </span>
          {level > 0 ? (
            <span
              className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground"
              title={`${count.confidence} confidence`}
            >
              <span className="flex gap-0.5" aria-hidden>
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "h-3 w-2",
                      step <= level ? "bg-primary" : "bg-border"
                    )}
                  />
                ))}
              </span>
              {count.confidence} confidence
            </span>
          ) : null}
        </div>
        <Spoken text={count.why} className="text-lg leading-8" />
        {parts && total > 0 ? (
          <div className="space-y-1.5">
            <div
              className="flex h-2 gap-px overflow-hidden bg-border"
              role="img"
              aria-label={parts
                .map(
                  (one) =>
                    `${one.votes} of ${total} jurors: ${VERDICT_WORDS[one.kind]}`
                )
                .join(", ")}
            >
              {parts.map((one) => (
                <span
                  key={one.kind}
                  className={VERDICT_STYLE[one.kind]?.bar}
                  style={{ width: `${(one.votes / total) * 100}%` }}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {parts
                .map(
                  (one) =>
                    `${one.votes} of ${total} jurors said ${(
                      VERDICT_WORDS[one.kind] ?? one.kind
                    ).toLowerCase()}`
                )
                .join(", ")}
            </p>
          </div>
        ) : null}
        {count.would_change ? (
          <p className="border-t pt-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              What would change this:
            </span>{" "}
            {count.would_change}
          </p>
        ) : null}
      </div>
    </article>
  )
}

/**
 * A published case as a page to read: the idea, what the court found,
 * charge by charge, who already builds it, what it told the owner to do,
 * and the whole transcript. Rendered on the server so every word of it can
 * be found and quoted.
 */
export default function CaseFile({ courtCase }: { courtCase: CourtCase }) {
  const ruling = courtCase.ruling
  const verdict = ruling?.verdict
  const competitors = courtCase.exhibits.find(
    (one) => one.kind === "competitors"
  )
  const rivals: Rival[] = rivalsOf(competitors?.payload ?? {})
  const rivalNames = Array.isArray(competitors?.payload.names)
    ? (competitors?.payload.names as string[])
    : []
  const ai = courtCase.exhibits.find((one) => one.kind === "ai_knowledge")
  const models = Array.isArray(ai?.payload.models)
    ? (ai?.payload.models as { model: string; tools: string[] }[])
    : []
  const lede = verdict?.note || ruling?.note || ""
  const transcript = courtCase.events.filter((one) => one.text.trim())

  return (
    <RivalsProvider rivals={rivals}>
      {/* The idea and the verdict, first */}
      <header className="border-b bg-sidebar px-4 py-12 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div className="space-y-6">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-1.5 bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  className="size-3.5"
                />
                Case dismissed
              </span>
              {courtCase.published ? (
                <span className="text-sm text-muted-foreground">
                  Published {shownOn(courtCase.published)}
                </span>
              ) : null}
            </p>
            <h1 className="font-heading text-4xl leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
              {courtCase.brief}
            </h1>
            {lede ? (
              <Spoken
                text={lede}
                className="max-w-2xl text-lg leading-8 text-muted-foreground"
              />
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="max-sm:w-full" asChild>
                <Link href={handoff(courtCase.brief)}>Now give it a name</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-background max-sm:w-full"
                asChild
              >
                <Link href="/dashboard/court/new">Put your idea on trial</Link>
              </Button>
            </div>
          </div>

          {/* The verdict at a glance */}
          <aside
            aria-label="The verdict at a glance"
            className="self-start border bg-card"
          >
            <p className="border-b p-4 font-heading text-2xl sm:p-5">
              The court looked for three reasons to stop.
            </p>
            <ul className="divide-y">
              {(verdict?.counts ?? []).map((count) => {
                const style =
                  VERDICT_STYLE[count.verdict] ?? VERDICT_STYLE.not_proven
                return (
                  <li
                    key={count.count}
                    className="flex items-center gap-3 p-4 sm:px-5"
                  >
                    <span className="font-heading text-3xl leading-none text-primary">
                      {count.count}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-medium">
                      {countTitle(count)}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 px-2 py-1 text-xs font-semibold",
                        style.chip
                      )}
                    >
                      {HELD[count.verdict] ?? VERDICT_WORDS[count.verdict]}
                    </span>
                  </li>
                )
              })}
              {!verdict ? (
                <li className="p-4 text-sm text-muted-foreground sm:px-5">
                  The hearing found no case to answer, so no trial was needed.
                </li>
              ) : null}
            </ul>
            <p className="border-t bg-muted/40 p-4 text-sm text-muted-foreground sm:px-5">
              Dismissed means the charge does not hold, which is good news for
              the idea.
            </p>
          </aside>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="min-w-0 space-y-16">
          {verdict ? (
            <Section
              title="The three charges, one by one."
              lede="Each charge asks a question that could sink the idea. Here is how the court answered it, and how sure it is."
            >
              <div className="space-y-3">
                {verdict.counts.map((count) => (
                  <CountCard
                    key={count.count}
                    count={count}
                    verdict={verdict}
                  />
                ))}
              </div>
            </Section>
          ) : null}

          <Section
            title="Who already builds it."
            lede="The clerk searched the market before any charge was laid. These are the companies it found."
          >
            {rivals.length > 0 ? (
              <RivalList rivals={rivals} wide />
            ) : rivalNames.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {rivalNames.map((name) => (
                  <li key={name} className="border bg-card px-3 py-1.5">
                    {name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border bg-card p-5">
                Nothing. The search found no product in this market.
              </p>
            )}
          </Section>

          {models.length > 0 ? (
            <Section
              title="What AI already knows."
              lede="Each assistant was asked about the market, cold. Here is what it named."
            >
              <ul className="grid gap-px border bg-border sm:grid-cols-3">
                {models.map((one) => (
                  <li key={one.model} className="space-y-1 bg-card p-4">
                    <p className="font-semibold capitalize">
                      {one.model.split("/").pop()}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {one.tools.length > 0
                        ? `Already knows: ${one.tools.join(", ")}`
                        : "Knows nothing of this market."}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {verdict?.orders && verdict.orders.length > 0 ? (
            <Section
              title="What the court told the owner to do next."
              lede={verdict.first_why}
            >
              <ol className="divide-y border bg-card">
                {verdict.orders.map((order, index) => (
                  <li
                    key={order.order}
                    className="grid gap-3 p-5 sm:grid-cols-[3rem_1fr_auto] sm:items-start sm:p-6"
                  >
                    <span className="font-heading text-4xl leading-none text-primary">
                      {index + 1}
                    </span>
                    <span className="space-y-1">
                      <span className="block text-lg font-medium">
                        {order.order}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Success looks like: {order.success}
                      </span>
                    </span>
                    <span className="shrink-0 bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                      {order.time}
                    </span>
                  </li>
                ))}
              </ol>
            </Section>
          ) : null}

          {transcript.length > 0 ? (
            <section>
              <details className="group border bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 sm:p-6">
                  <span>
                    <span className="block font-heading text-3xl">
                      Read the full transcript.
                    </span>
                    <span className="block text-muted-foreground">
                      Every question, answer and ruling, in order.
                    </span>
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    className="size-6 shrink-0 transition-transform group-open:rotate-180"
                  />
                </summary>
                <ol className="divide-y border-t">
                  {transcript.map((event, index) => (
                    <li key={index} className="space-y-1.5 p-5 sm:px-6">
                      <p
                        className={cn(
                          "text-[0.6875rem] font-semibold tracking-widest uppercase",
                          ROLE_TONE[event.role] ?? "text-muted-foreground"
                        )}
                      >
                        {event.role === "defendant"
                          ? "The owner"
                          : (ROLES[event.role] ?? event.role)}
                      </p>
                      <Spoken text={event.text} className="leading-7" />
                    </li>
                  ))}
                </ol>
              </details>
            </section>
          ) : null}

          {verdict?.disclaimer ? (
            <p className="text-sm text-muted-foreground">
              {verdict.disclaimer}
            </p>
          ) : null}
        </div>

        {/* The way in, always in reach */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-5 border border-primary/25 bg-tint p-6">
            <p className="font-heading text-3xl leading-tight">
              Is your idea next?
            </p>
            <p className="text-muted-foreground">
              The hearing, where the court finds who already builds it, is free.
              Put the idea on trial when you want a verdict.
            </p>
            <Button size="lg" className="w-full" asChild>
              <Link href="/dashboard/court/new">Put your idea on trial</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full bg-background"
              asChild
            >
              <Link href="/court/docket">Read more cases</Link>
            </Button>
          </div>
          <dl className="mt-3 space-y-3 border bg-card p-5 text-sm">
            <div>
              <dt className={EYEBROW}>Judge</dt>
              <dd>{courtCase.judge_name}</dd>
            </div>
            {ruling?.stage ? (
              <div>
                <dt className={EYEBROW}>Stage of the idea</dt>
                <dd>{ruling.stage.label}</dd>
              </div>
            ) : null}
            {verdict?.jurors?.length ? (
              <div>
                <dt className={EYEBROW}>Jury</dt>
                <dd>{verdict.jurors.length} jurors</dd>
              </div>
            ) : null}
            <div>
              <dt className={EYEBROW}>Companies found</dt>
              <dd>{rivals.length || rivalNames.length}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </RivalsProvider>
  )
}
