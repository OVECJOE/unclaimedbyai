"use client"

/**
 * The page an idea ends on. It answers first: the name to start with,
 * drawn as a brand, with what was found about it. Then every name kept, the
 * best drawn as brands, each opening its full check, which draws its logo. Then a way to keep
 * them, a way to ask for different ones, and, for whoever doubts it, how
 * the names were made and what happened to the rest.
 */
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useState } from "react"
import { quickChanges } from "@/components/chat/composer"
import { DROPPED, STUDIOS } from "@/components/chat/copy"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import type { IdeaOutcome, Refine, TraceIdea } from "@/lib/api"
import { SCALES } from "@/lib/court"
import { listed, type IdeaName, type IdeaView } from "@/lib/idea-view"
import { cn, nameToSlug } from "@/lib/utils"

const count = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`

const NUMBERS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
]
const spelled = (n: number) => NUMBERS[n] ?? n.toLocaleString("en-US")

const FATE: Partial<Record<IdeaOutcome, string>> = {
  spare: "Held back, the list was full",
  ...Object.fromEntries(
    Object.entries(DROPPED).map(([outcome, copy]) => [outcome, copy.label])
  ),
}

const checkHref = (name: string) => `/check/${nameToSlug(name)}`

/** Where the name stands: its .com, and its usernames once checked. */
function standing(name: IdeaName): string {
  const address = name.com
    ? `${name.name.toLowerCase()}.com is free`
    : "Free on .io or .co, not .com"
  if (!name.checked?.socials.of) return address
  return `${address}, ${name.checked.socials.free} of ${name.checked.socials.of} usernames free`
}

/** While names are written: the latest ones, as the registry answers. */
function Writing({ ideas }: { ideas: TraceIdea[] }) {
  return (
    <div className="flex aspect-[1.6] w-full flex-wrap content-center items-center justify-center gap-x-4 gap-y-2 overflow-hidden bg-muted p-8">
      {ideas.length ? (
        ideas.map((idea, index) => (
          <span
            key={`${idea.name}-${index}`}
            className={cn(
              "row-in font-heading text-2xl",
              idea.outcome === null
                ? "text-muted-foreground"
                : listed(idea)
                  ? "text-foreground"
                  : "text-muted-foreground/60 line-through"
            )}
          >
            {idea.name}
          </span>
        ))
      ) : (
        <span className="h-full w-full animate-pulse" />
      )}
    </div>
  )
}

/** A name's logo, or the space it will fill once designed. */
function Logo({
  name,
  big = false,
  className,
}: {
  name: IdeaName | null
  big?: boolean
  className?: string
}) {
  if (name?.mark?.art) {
    return (
      <div className={cn("row-in", className)}>
        <Wordmark name={name.name} design={name.mark} aspect={1.6} fixed />
      </div>
    )
  }
  return (
    <div
      className={cn(
        "flex aspect-[1.6] w-full items-center justify-center bg-muted",
        className
      )}
    >
      {name ? (
        <span className="space-y-2 text-center">
          <span
            className={cn(
              "block font-heading text-muted-foreground",
              big ? "text-5xl" : "text-3xl"
            )}
          >
            {name.name}
          </span>
          <span
            className={cn(
              "block text-xs text-muted-foreground",
              name.drawing && "animate-pulse"
            )}
          >
            {name.drawing ? "Drawing the logo" : "No logo yet"}
          </span>
        </span>
      ) : (
        <span className="h-full w-full animate-pulse bg-muted" />
      )}
    </div>
  )
}

function Readout({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm">{label}</dt>
      <dd
        className={cn(
          "text-lg font-semibold",
          value === null && "animate-pulse font-normal text-muted-foreground"
        )}
      >
        {value ?? "Counting…"}
      </dd>
    </div>
  )
}

function Answer({ view, onRetry }: { view: IdeaView; onRetry: () => void }) {
  const { top } = view
  const others = view.kept - 1
  const headline = view.failed
    ? "The names did not finish."
    : view.running && !top
      ? "Naming your idea…"
      : top
        ? others > 0
          ? `${top.name}, and ${others} more.`
          : `${top.name}.`
        : "No name made the list."
  const coms = view.names.filter((name) => name.com).length
  const detail = view.failed
    ? "Nothing you were charged for is lost. Try again and the run starts over."
    : view.running
      ? view.step
      : view.kept
        ? `${coms === view.kept ? `Every one has a free .com` : `${coms} of ${view.kept} have a free .com`}, confirmed with the registry while they were made. ${top?.why ?? ""}`.trim()
        : "Every name written was taken or too close to another product. Ask again below, or loosen the idea."

  return (
    <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
        <div className="space-y-8">
          <div className="space-y-5">
            <p className="text-sm" role="status">
              {view.running
                ? view.written
                  ? `${count(view.written, "name")} written so far`
                  : "Starting"
                : view.summary
                  ? "Names for your idea"
                  : "Your names"}
            </p>
            <h1 className="font-heading text-6xl leading-[0.95] tracking-tight break-words sm:text-7xl lg:text-8xl">
              {headline}
            </h1>
            <p className="max-w-xl text-xl text-pretty text-muted-foreground">
              {detail}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-4">
            <Readout
              label="Names written"
              value={view.written ? view.written.toLocaleString("en-US") : null}
            />
            <Readout
              label=".com taken"
              value={
                view.asked
                  ? (
                      view.fates.find((fate) => fate.outcome === "com_taken")
                        ?.count ?? 0
                    ).toLocaleString("en-US")
                  : null
              }
            />
            <Readout
              label="Kept"
              value={view.kept || !view.running ? String(view.kept) : null}
            />
            <Readout
              label="Products avoided"
              value={
                view.market.length || !view.running
                  ? String(view.market.length)
                  : null
              }
            />
          </dl>

          {view.running ? (
            <div
              className="h-1.5 overflow-hidden bg-muted"
              role="progressbar"
              aria-valuenow={view.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Names being made"
            >
              <div
                className="h-full bg-primary transition-[width] duration-700 ease-out"
                style={{ width: `${Math.max(3, view.progress)}%` }}
              />
            </div>
          ) : view.failed ? (
            <Button size="lg" className="max-sm:w-full" onClick={onRetry}>
              Try again
            </Button>
          ) : top ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="max-sm:w-full">
                <Link href={checkHref(top.name)}>
                  Check {top.name} in full
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    data-icon="inline-end"
                  />
                </Link>
              </Button>
              {others > 0 ? (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="max-sm:w-full"
                >
                  <a href="#names">See all {view.kept}</a>
                </Button>
              ) : null}
            </div>
          ) : (
            <Button asChild size="lg" className="max-sm:w-full">
              <a href="#again">Ask for different names</a>
            </Button>
          )}
        </div>

        {view.failed ? null : (
          <figure className="border bg-card shadow-2xl shadow-primary/20">
            {!top && view.running ? (
              <Writing ideas={view.recent} />
            ) : (
              <Logo name={top} big />
            )}
            <figcaption className="space-y-1 border-t px-5 py-4">
              {top ? (
                <>
                  <p className="font-medium">{standing(top)}</p>
                  {top.say ? (
                    <p className="text-sm text-muted-foreground">
                      Say it {top.say}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="text-sm">
                  {view.written
                    ? "Struck through: the .com is taken. The best free one shows here, drawn as a brand."
                    : "The best name shows here, drawn as a brand."}
                </p>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  )
}

/** A name with its logo, or with no picture at all when it has none: the
 *  check draws one, so the card says that instead. */
function NameCard({ name, index }: { name: IdeaName; index: number }) {
  const pictured = !!name.mark?.art || name.drawing
  return (
    <Link
      href={checkHref(name.name)}
      className="group row-in flex flex-col border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/15 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      {pictured ? <Logo name={name} /> : null}
      <div
        className={cn("flex flex-1 flex-col gap-2 p-5", pictured && "border-t")}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg leading-snug font-semibold break-words">
            {pictured ? (
              <span className="sr-only">{name.name}: </span>
            ) : (
              <span className="mb-2 block font-heading text-4xl leading-none font-normal">
                {name.name}
              </span>
            )}
            {standing(name)}
          </h3>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
          />
        </div>
        {name.why ? (
          <p className="text-sm text-pretty text-muted-foreground">
            {name.why}
          </p>
        ) : null}
        {name.say ? (
          <p className="mt-auto pt-2 text-sm text-muted-foreground">
            Say it {name.say}
          </p>
        ) : null}
        {pictured ? null : (
          <p
            className={cn(
              "text-sm font-semibold text-primary",
              !name.say && "mt-auto pt-2"
            )}
          >
            Check it and get its logo
          </p>
        )}
      </div>
    </Link>
  )
}

function Names({ view }: { view: IdeaView }) {
  const shown = view.rounds.filter(
    (round) => round.names.length || round.status === "generating"
  )
  if (!view.names.length) return null
  return (
    <section id="names" className="scroll-mt-20 border-t px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-end lg:gap-16">
          <h2 className="font-heading text-5xl leading-none tracking-tight text-balance md:text-6xl">
            {view.kept === 1
              ? "One name, ready to check."
              : `${spelled(view.kept)} names to choose from.`}
          </h2>
          <p className="text-lg text-pretty text-muted-foreground">
            The best are already drawn as brands. Open any name for its full
            check, free: every website ending, the usernames, the app stores and
            what AI chatbots already think it is. Its logo is drawn with it.
          </p>
        </div>
        {[...shown].reverse().map((round) => (
          <div key={round.number} className="space-y-5">
            {shown.length > 1 ? (
              <h3 className="text-lg font-semibold">
                {round.number === 1
                  ? "The first names"
                  : round.request
                    ? `You asked for “${round.request}”`
                    : `Round ${round.number}`}
              </h3>
            ) : null}
            {/* Pictured names keep to rows of their own, so no card is
                stretched to the height of a logo beside it. */}
            {[
              round.names.filter((name) => name.mark?.art || name.drawing),
              round.names.filter((name) => !name.mark?.art && !name.drawing),
            ].map((names, group) =>
              names.length ? (
                <div
                  key={group}
                  className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {names.map((name, index) => (
                    <NameCard key={name.name} name={name} index={index} />
                  ))}
                </div>
              ) : null
            )}
            {round.status === "generating" ? (
              <div className="border border-dashed p-6 text-center text-sm text-muted-foreground">
                More names are being written…
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}

/** Asks for another round: quick changes to pick, or words of their own. */
function AgainPanel({
  view,
  query,
  crowded,
  refine,
  visitor,
  onAsk,
  onStop,
  onSignUp,
}: {
  view: IdeaView
  query: string
  crowded: string[]
  refine: Refine
  visitor: boolean
  onAsk: (request: string) => Promise<boolean>
  onStop: () => void
  onSignUp: () => void
}) {
  const [draft, setDraft] = useState("")
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const closed = view.running || !!refine.blocked
  const request = [...picked, draft.trim()].filter(Boolean).join(". ")

  async function submit() {
    if (!request || closed || busy) return
    setBusy(true)
    try {
      if (await onAsk(request.slice(0, 400))) {
        setDraft("")
        setPicked([])
      }
    } finally {
      setBusy(false)
    }
  }

  const hint =
    refine.blocked === "sign_in" ? (
      <>
        Your free round is used.{" "}
        <button
          type="button"
          onClick={onSignUp}
          className="text-primary underline underline-offset-2"
        >
          Sign up
        </button>{" "}
        for two more on every search.
      </>
    ) : refine.blocked === "credits" ? (
      <>
        A new round costs 1 credit and you have none.{" "}
        <Link
          href="/dashboard/billing"
          className="text-primary underline underline-offset-2"
        >
          Get credits
        </Link>
      </>
    ) : refine.blocked === "limit" ? (
      "This search has had all its rounds. Start a new one from the home page."
    ) : refine.free_left ? (
      `${count(refine.free_left, "free round")} left.${visitor ? " Accounts get two on every search." : ""}`
    ) : (
      "Each new round costs 1 credit."
    )

  return (
    <div
      id="again"
      className="scroll-mt-20 space-y-6 bg-background p-6 sm:p-10"
    >
      <div className="space-y-2">
        <h2 className="font-heading text-4xl leading-tight">
          Want different ones?
        </h2>
        <p className="text-pretty text-muted-foreground">
          Say what to change. The names you have stay, and the new ones are
          checked the same way.
        </p>
      </div>
      {view.running ? (
        <div className="flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="animate-pulse">Writing new names…</p>
          <Button variant="outline" onClick={onStop} className="max-sm:w-full">
            Stop
          </Button>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          <div className="flex flex-wrap gap-2">
            {quickChanges(crowded, query).map((change) => {
              const on = picked.includes(change)
              return (
                <Button
                  key={change}
                  type="button"
                  size="sm"
                  variant={on ? "default" : "outline"}
                  aria-pressed={on}
                  disabled={closed}
                  onClick={() =>
                    setPicked((current) =>
                      on
                        ? current.filter((item) => item !== change)
                        : [...current, change]
                    )
                  }
                >
                  {change}
                </Button>
              )
            })}
          </div>
          <div className="flex flex-col gap-3 border p-3 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 sm:flex-row sm:items-end">
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, 400))}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault()
                  void submit()
                }
              }}
              disabled={closed}
              rows={2}
              aria-label="What should change"
              placeholder={`Warmer, or more like ${view.top?.name ?? "one you liked"}`}
              className="min-h-0 resize-none border-0 px-1 shadow-none focus-visible:ring-0 md:text-base"
            />
            <Button
              type="submit"
              disabled={!request || closed || busy}
              className="shrink-0 max-sm:w-full"
            >
              {busy ? "Starting…" : "New names"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </form>
      )}
    </div>
  )
}

function Made({ view }: { view: IdeaView }) {
  const [open, setOpen] = useState(false)
  if (!view.written || view.running) return null
  const read = [
    ["Building", view.summary],
    ["For", view.audience],
    ["Kind", view.category],
    ["Tone", view.tone && view.tone[0].toUpperCase() + view.tone.slice(1)],
  ].filter((row): row is [string, string] => !!row[1])
  return (
    <section className="border-t bg-muted/40 px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <h2 className="max-w-3xl font-heading text-5xl leading-none tracking-tight text-balance md:text-6xl">
          {count(view.written, "name")} written. {spelled(view.kept)} kept.
        </h2>
        <div className="grid gap-10 md:grid-cols-3 md:gap-12">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">What we read</h3>
            <dl className="space-y-3">
              {read.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-pretty">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Who we kept away from</h3>
            {view.market.length ? (
              <ul className="divide-y border-y">
                {view.market.map((row) => (
                  <li
                    key={row.name}
                    className="flex justify-between gap-4 py-2.5"
                  >
                    <span className="min-w-0 truncate">{row.name}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {SCALES[row.scale as keyof typeof SCALES] ?? row.scale}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                The web search found no product doing the same job.
              </p>
            )}
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Why the rest went</h3>
            {view.fates.length === 0 ? (
              <p className="text-muted-foreground">
                None went. Every name written was kept.
              </p>
            ) : null}
            <ul className="divide-y border-y empty:hidden">
              {view.fates.map((fate) => (
                <li key={fate.outcome} className="space-y-0.5 py-2.5">
                  <p className="flex justify-between gap-4">
                    <span>{FATE[fate.outcome] ?? fate.outcome}</span>
                    <span className="font-semibold tabular-nums">
                      {fate.count.toLocaleString("en-US")}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Such as {fate.examples.join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="lg" className="max-sm:w-full">
              {open ? "Hide" : "Show"} all {count(view.written, "name")}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-10 space-y-10">
            {view.all.map((group) => (
              <div key={group.studio} className="space-y-2">
                <h3 className="text-lg font-semibold">
                  {STUDIOS[group.studio].name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {STUDIOS[group.studio].how} Kept names are dark, the rest are
                  struck through.
                </p>
                <p className="leading-loose text-pretty">
                  {group.ideas.map((idea, index) => (
                    <span key={`${idea.name}-${index}`}>
                      {listed(idea) ? (
                        <Link
                          href={checkHref(idea.name)}
                          className="font-semibold underline-offset-4 hover:underline"
                        >
                          {idea.name}
                        </Link>
                      ) : (
                        <span
                          className="text-muted-foreground line-through decoration-muted-foreground/50"
                          title={
                            idea.outcome
                              ? (FATE[idea.outcome] ?? undefined)
                              : undefined
                          }
                        >
                          {idea.name}
                        </span>
                      )}
                      {index < group.ideas.length - 1 ? ", " : null}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  )
}

export default function IdeaResults({
  view,
  query,
  crowded,
  refine,
  visitor,
  keep,
  onAsk,
  onStop,
  onRetry,
  onSignUp,
}: {
  view: IdeaView
  query: string
  crowded: string[]
  refine: Refine | null
  visitor: boolean
  /** The band that keeps the names: an email ask, or the one-tap sign-up. */
  keep: React.ReactNode
  onAsk: (request: string) => Promise<boolean>
  onStop: () => void
  onRetry: () => void
  onSignUp: () => void
}) {
  return (
    <>
      <Answer view={view} onRetry={onRetry} />
      <Names view={view} />
      {keep || (refine && refine.blocked !== "unavailable") ? (
        <section className="px-4 pb-16 md:pb-24">
          <div
            className={cn(
              "mx-auto grid max-w-7xl gap-px border bg-border",
              keep &&
                refine &&
                refine.blocked !== "unavailable" &&
                "lg:grid-cols-2"
            )}
          >
            {keep}
            {refine && refine.blocked !== "unavailable" ? (
              <AgainPanel
                view={view}
                query={query}
                crowded={crowded}
                refine={refine}
                visitor={visitor}
                onAsk={onAsk}
                onStop={onStop}
                onSignUp={onSignUp}
              />
            ) : null}
          </div>
        </section>
      ) : null}
      <Made view={view} />
    </>
  )
}

/** The panel that keeps the names: an email ask, or the one-tap sign-up. */
export function KeepPanel({
  title,
  text,
  children,
}: {
  title: string
  text: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div id="keep" className="scroll-mt-20 space-y-6 bg-background p-6 sm:p-10">
      <div className="space-y-2">
        <h2 className="font-heading text-4xl leading-tight">{title}</h2>
        <p className="text-pretty text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  )
}

/** While it is not yet known what the idea's page will show. */
export function IdeaSkeleton() {
  return (
    <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24" aria-busy>
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
        <div className="space-y-6">
          <div className="h-4 w-40 animate-pulse bg-muted" />
          <div className="h-20 w-4/5 animate-pulse bg-muted" />
          <div className="h-6 w-3/5 animate-pulse bg-muted" />
        </div>
        <div className="aspect-[1.6] w-full animate-pulse bg-muted" />
      </div>
    </section>
  )
}
