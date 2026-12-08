"use client"

import { useCallback, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { RunTrace, SearchRound, TraceIdea } from "@/lib/api"
import { SCALES } from "@/lib/court"
import { diceLogo } from "@/lib/result-mappers"
import { cn } from "@/lib/utils"
import { DROPPED, FIRST_STUDIOS, STUDIOS, plural } from "./copy"
import { Typed, useWriter, words } from "./stream"
import { Facts, factsCost, Reply, Said, type Fact } from "./turns"

type StepKey = "brief" | "market" | "reuse" | "studios" | "dropped" | "editor"

const WORKING: Record<StepKey, string> = {
  brief: "Reading your idea…",
  market: "Looking at your market…",
  reuse: "Going back over your brief…",
  studios: "Writing names…",
  dropped: "Removing what would not work…",
  editor: "The editor is ordering the rest…",
}

const EMPTY: RunTrace = {
  brief: null,
  market: null,
  ideas: [],
  retries: 0,
  screened: false,
  stopped: false,
}

type Body = {
  title: string
  text: string
  cost: number
  render?: (budget: number) => React.ReactNode
}

function facts(rows: Fact[]): Pick<Body, "cost" | "render"> {
  if (!rows.length) return { cost: 0 }
  return {
    cost: factsCost(rows),
    render: (budget) => <Facts rows={rows} budget={budget} />,
  }
}

function rowsOf(pairs: [string, string | string[] | undefined][]): Fact[] {
  return pairs.flatMap(([label, value]) => {
    const text = Array.isArray(value) ? value.join(", ") : value
    return text ? [[label, text] as Fact] : []
  })
}

function briefBody(trace: RunTrace): Body {
  const brief = trace.brief ?? {}
  const rows = rowsOf([
    ["What you are building", brief.summary],
    ["Who it is for", brief.audience],
    ["Tone", brief.tone],
    ["Kind of product", brief.category],
  ])
  return {
    title: "I read your idea",
    text: rows.length
      ? "This decides who the name has to work for. If I got it wrong, say so below once I finish."
      : "I could not summarise it, so the names come from your words as written.",
    ...facts(rows),
  }
}

function marketBody(trace: RunTrace): Body {
  const market = trace.market ?? {}
  const rows = rowsOf([
    [
      "Stay away from, biggest first",
      market.ranked?.length
        ? market.ranked.map((one) => `${one.name} (${SCALES[one.scale]})`)
        : market.competitors,
    ],
    ["Customer words", market.customer_words],
    ["Overused parts", market.crowded],
  ])
  if (!rows.length) {
    return {
      title: "I could not search your market this time",
      text: "The names come from your idea alone.",
      cost: 0,
    }
  }
  return {
    title: "I looked at your market",
    text: "A web search, so new names stay away from what is already used. It can miss businesses.",
    ...facts(rows),
  }
}

function studioGroups(ideas: TraceIdea[]) {
  // In the order they first answered, so nothing already written moves.
  const groups = new Map<TraceIdea["studio"], TraceIdea[]>()
  for (const idea of ideas) {
    groups.set(idea.studio, [...(groups.get(idea.studio) ?? []), idea])
  }
  return [...groups.entries()]
}

/** On the list: a free .com, or, when too few were found, a free .io or .co. */
export const isListed = (idea: TraceIdea) =>
  idea.outcome === "listed" || idea.outcome === "alt_tld"

const isLive = (idea: TraceIdea) => isListed(idea) || idea.outcome === null

function Sieve({ ideas, complete }: { ideas: TraceIdea[]; complete: boolean }) {
  const taken = ideas.filter(
    (idea) => idea.outcome === "com_taken" || idea.outcome === "handles_taken"
  ).length
  const other = ideas.filter(
    (idea) =>
      idea.outcome === "hard" ||
      idea.outcome === "length" ||
      idea.outcome === "close" ||
      idea.outcome === "no_answer"
  ).length
  const free = ideas.filter(
    (idea) => idea.outcome === "listed" || idea.outcome === "spare"
  ).length
  const elsewhere = ideas.filter((idea) => idea.outcome === "alt_tld").length
  const checking = ideas.filter((idea) => idea.outcome === null).length
  const decided = ideas.filter((idea) => idea.outcome !== null).slice(-6)
  const cells: [string, number][] = [
    ["Written", ideas.length],
    ["Already taken", taken],
    ["Set aside", other],
    ["Free .com", free],
  ]
  return (
    <div className="space-y-3 border bg-background/80 p-4">
      <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
        {cells.map(([label, value]) => (
          <div key={label} className="space-y-1 bg-background p-3">
            <dt className="text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase">
              {label}
            </dt>
            <dd
              className={cn(
                "font-heading text-3xl tabular-nums",
                label === "Free .com" && value > 0 && "text-primary"
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {complete
          ? `From ${plural(ideas.length, "idea")}, ${plural(free, "name")} had a free .com.${elsewhere ? ` ${plural(elsewhere, "more name")} had a free .io or .co, marked Not .com.` : ""} The rest were taken or set aside.`
          : checking
            ? `Checking ${plural(checking, "name")} against the registry…`
            : "Looking for more names…"}
      </p>
      {decided.length ? (
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {decided.map((idea) => (
            <span
              key={idea.name}
              className={cn(
                "animate-in fade-in-0",
                isListed(idea) || idea.outcome === "spare"
                  ? "font-medium text-primary"
                  : "text-muted-foreground line-through"
              )}
            >
              {idea.name}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  )
}

function Studios({
  ideas,
  complete,
  budget,
  onName,
}: {
  ideas: TraceIdea[]
  complete: boolean
  budget: number
  onName: (name: string) => void
}) {
  const groups = studioGroups(ideas)
  const costs = groups.map(([, mine]) => mine.filter(isLive).length + 1)
  const waiting = complete
    ? []
    : FIRST_STUDIOS.filter((key) => !groups.some(([other]) => other === key))
  return (
    <ul className="divide-y border bg-background/80">
      {groups.map(([key, mine], index) => {
        const left = budget - costs.slice(0, index).reduce((a, b) => a + b, 0)
        if (left <= 0) return null
        const live = mine.filter(isLive)
        const listed = mine.filter(isListed)
        const checking = mine.some((idea) => idea.outcome === null) && !complete
        const examples = mine
          .flatMap((idea) =>
            idea.outcome &&
            idea.outcome !== "listed" &&
            idea.outcome !== "alt_tld" &&
            idea.outcome !== "spare"
              ? [`${idea.name} (${DROPPED[idea.outcome].short})`]
              : []
          )
          .slice(0, 3)
        return (
          <li key={key} className="space-y-2 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3 className="font-medium">{STUDIOS[key].name}</h3>
              <span className="text-xs text-muted-foreground">
                {checking
                  ? `${plural(mine.length, "idea")}, checking…`
                  : `${plural(mine.length, "idea")}, ${listed.length} listed`}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{STUDIOS[key].how}</p>
            {live.length ? (
              <div className="flex flex-wrap gap-1.5">
                {live.slice(0, left - 1).map((idea) =>
                  isListed(idea) ? (
                    <Button
                      key={idea.name}
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onName(idea.name)}
                      className="animate-in tracking-normal normal-case fade-in-0 zoom-in-95"
                    >
                      {idea.name}
                      {idea.outcome === "alt_tld" ? (
                        <span className="ml-1.5 text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                          Not .com
                        </span>
                      ) : null}
                    </Button>
                  ) : (
                    <span
                      key={idea.name}
                      className="border border-dashed px-2 py-1 text-xs text-muted-foreground"
                    >
                      {idea.name}
                    </span>
                  )
                )}
              </div>
            ) : null}
            {examples.length && left >= costs[index] ? (
              <p className="text-xs text-muted-foreground">
                Dropped, for example: {examples.join(", ")}
              </p>
            ) : null}
          </li>
        )
      })}
      {waiting.map((key) => (
        <li
          key={key}
          className="flex flex-wrap items-baseline justify-between gap-x-3 p-4"
        >
          <h3 className="font-medium">{STUDIOS[key].name}</h3>
          <span className="text-xs text-muted-foreground">writing…</span>
        </li>
      ))}
    </ul>
  )
}

function studiosBody(
  trace: RunTrace,
  complete: boolean,
  onName: (name: string) => void
): Body {
  const again = trace.retries
    ? ` Too few passed at first, so I asked again ${plural(trace.retries, "time")}, going back to whoever's names were most often free.`
    : ""
  return {
    title: complete
      ? `${plural(trace.ideas.length, "name")} written`
      : "Writing names",
    text: `Each group of names is made in a different way.${again} Tap a listed name to see why it exists.`,
    cost: studioGroups(trace.ideas).reduce(
      (sum, [, mine]) => sum + mine.filter(isLive).length + 1,
      0
    ),
    render: (budget) => (
      <div className="space-y-3">
        <Sieve ideas={trace.ideas} complete={complete} />
        <Studios
          ideas={trace.ideas}
          complete={complete}
          budget={budget}
          onName={onName}
        />
      </div>
    ),
  }
}

function droppedBody(trace: RunTrace): Body {
  let total = 0
  const rows: Fact[] = []
  for (const [outcome, copy] of Object.entries(DROPPED)) {
    const mine = trace.ideas.filter((idea) => idea.outcome === outcome)
    if (!mine.length) continue
    total += mine.length
    const examples = mine
      .slice(0, 2)
      .map((idea) =>
        idea.detail ? `${idea.name}, close to ${idea.detail}` : idea.name
      )
    rows.push([copy.label, `${mine.length}, such as ${examples.join(" and ")}`])
  }
  const spare = trace.ideas.filter((idea) => idea.outcome === "spare").length
  if (spare) {
    rows.push([
      "Held back",
      `${spare} had a free .com, but your list was already full.`,
    ])
  }
  return {
    title: total
      ? `I removed ${total} that would not work`
      : "Nothing had to be removed",
    text: total
      ? "Every dropped name has one reason."
      : "Every idea passed the checks.",
    ...facts(rows),
  }
}

export const listedIdeas = (trace: RunTrace | null) =>
  (trace?.ideas ?? [])
    .filter(isListed)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))

function Ranking({
  ideas,
  budget,
  onName,
}: {
  ideas: TraceIdea[]
  budget: number
  onName: (name: string) => void
}) {
  const costs = ideas.map((idea) => words(idea.why ?? idea.name))
  return (
    <div className="border bg-background/80">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Why this name</TableHead>
            <TableHead className="w-10">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ideas.map((idea, index) => {
            const left =
              budget - costs.slice(0, index).reduce((a, b) => a + b, 0)
            if (left <= 0) return null
            return (
              <TableRow
                key={idea.name}
                className="cursor-pointer"
                onClick={() => onName(idea.name)}
              >
                <TableCell className="align-top">
                  <span className="flex items-center gap-3 font-medium">
                    <Avatar size="sm">
                      <AvatarImage src={diceLogo(idea.name)} alt="" />
                      <AvatarFallback>{idea.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {idea.name}
                    {idea.outcome === "alt_tld" ? (
                      <span className="border px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                        Not .com
                      </span>
                    ) : null}
                  </span>
                  {idea.say ? (
                    <span className="mt-0.5 block pl-9 text-xs text-muted-foreground">
                      {idea.say}
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="whitespace-normal text-muted-foreground sm:min-w-56">
                  {idea.why ? <Typed text={idea.why} budget={left} /> : null}
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    aria-label={`Open ${idea.name}`}
                    className="cursor-pointer"
                  >
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      className="size-4 text-muted-foreground"
                    />
                  </button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

function editorBody(trace: RunTrace, onName: (name: string) => void): Body {
  const ideas = listedIdeas(trace)
  return {
    title: "An editor put the rest in order",
    text: "A separate AI ranks how easy each name is to say and remember and how well it fits. It is an opinion, not a check. Pronunciations are suggestions.",
    cost: ideas.reduce((sum, idea) => sum + words(idea.why ?? idea.name), 0),
    render: (budget) => (
      <Ranking ideas={ideas} budget={budget} onName={onName} />
    ),
  }
}

function Step({
  body,
  instant,
  mark,
  working,
  onWritten,
}: {
  body: Body
  instant: boolean
  mark: boolean
  working: boolean
  onWritten: () => void
}) {
  const intro = words(body.title) + words(body.text)
  const total = intro + body.cost
  const { written, ref } = useWriter(total, { instant, onDone: onWritten })
  const writing = written < total
  return (
    <Reply mark={mark || writing} working={working || writing}>
      <div ref={ref} aria-busy={writing} className="space-y-3">
        <Said title={body.title} text={body.text} budget={written} />
        {body.render && written > intro ? body.render(written - intro) : null}
      </div>
    </Reply>
  )
}

/** One run as a conversation: a message per step, each saying what it did
 *  and why, written out as the server reports it. `children` follow once
 *  the run has settled and everything above has been written. */
export default function RoundTurns({
  round,
  onName,
  live,
  children,
}: {
  round: SearchRound
  onName: (name: string) => void
  /** Shown under the working line while the run goes on. */
  live?: React.ReactNode
  children: (instant: boolean) => React.ReactNode
}) {
  const trace = round.trace ?? EMPTY
  const running = round.status === "generating"
  const studiosDone = trace.screened || !running
  const order: StepKey[] =
    round.number === 1
      ? ["brief", "market", "studios", "dropped", "editor"]
      : ["reuse", "studios", "dropped", "editor"]
  const available: Record<StepKey, boolean> = {
    brief: trace.brief !== null,
    market: trace.market !== null,
    reuse: trace.brief !== null,
    studios: trace.ideas.length > 0,
    dropped: trace.screened && trace.ideas.length > 0,
    editor: round.status === "ready" && listedIdeas(trace).length > 0,
  }
  // What had already happened when the page opened is shown at once.
  const [opened] = useState(() => ({
    steps: new Set(order.filter((key) => available[key])),
    settled: !running,
  }))
  const [written, setWritten] = useState(() => new Set(opened.steps))
  const markWritten = useCallback((key: StepKey) => {
    setWritten((current) =>
      current.has(key) ? current : new Set(current).add(key)
    )
  }, [])

  // Steps are told in order: each waits for the one before it to be both
  // done and written.
  const shown: StepKey[] = []
  let waitingFor: StepKey | null = null
  let telling = false
  for (const key of order) {
    if (!available[key]) {
      // A settled run skips what it never did.
      if (!running) continue
      waitingFor = key
      break
    }
    shown.push(key)
    if (!written.has(key) || (key === "studios" && !studiosDone)) {
      telling = true
      break
    }
  }

  const bodies: Record<StepKey, () => Body> = {
    brief: () => briefBody(trace),
    market: () => marketBody(trace),
    reuse: () => ({
      title: "I reused what I learned",
      text: "Your brief and the market study still apply. I will not suggest names I have already tried.",
      cost: 0,
    }),
    studios: () => studiosBody(trace, studiosDone, onName),
    dropped: () => droppedBody(trace),
    editor: () => editorBody(trace, onName),
  }
  const latest = shown.at(-1)
  const [showSteps, setShowSteps] = useState(false)
  // Opened after it finished: the names come first and the telling folds.
  // A run being watched keeps the order it was told in.
  const folds = opened.settled && round.status === "ready"

  return (
    <>
      <p role="status" className="sr-only">
        {running && waitingFor
          ? WORKING[waitingFor]
          : latest && running
            ? bodies[latest]().title
            : ""}
      </p>
      {folds ? (
        <>
          {children(true)}
          {shown.length ? (
            <Reply mark={false}>
              <Button
                type="button"
                variant="outline"
                aria-expanded={showSteps}
                onClick={() => setShowSteps((value) => !value)}
              >
                {showSteps ? "Hide the steps" : "How I got these names"}
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  className={cn("size-4", showSteps && "rotate-180")}
                />
              </Button>
            </Reply>
          ) : null}
        </>
      ) : null}
      {(folds && !showSteps ? [] : shown).map((key, index) => (
        <Step
          key={key}
          body={bodies[key]()}
          instant={opened.steps.has(key)}
          mark={!folds && index === 0}
          working={key === "studios" && !studiosDone}
          onWritten={() => markWritten(key)}
        />
      ))}
      {running && waitingFor ? (
        <Reply working>
          <p className="py-1 text-sm text-muted-foreground">
            {WORKING[waitingFor]}
          </p>
          {live}
        </Reply>
      ) : running ? (
        live ? (
          <Reply mark={false}>{live}</Reply>
        ) : null
      ) : telling || folds ? null : (
        children(opened.settled)
      )}
    </>
  )
}
