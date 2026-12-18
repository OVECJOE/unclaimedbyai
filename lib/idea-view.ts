/**
 * What the page for an idea says, worked out from the search: the names
 * kept, newest round first and best first within a round, what each was
 * found to be, and what happened to everything else that was written.
 * Pure, so the page and its tests read the same thing.
 */
import type {
  IdeaOutcome,
  PendingName,
  RunTrace,
  SearchHeader,
  SearchResultsPayload,
  TraceIdea,
} from "@/lib/api"
import type { Design } from "@/lib/wordmark"

type Item = SearchResultsPayload["items"][number]

export type IdeaName = {
  name: string
  /** The round that listed it. */
  round: number
  /** Its logo, once drawn. */
  mark: Design | null
  /** Its logo is being drawn now. The best names get one unasked; any
   *  other gets it when the name is checked. */
  drawing: boolean
  /** Free on the .com, or, when too few were, only on a .io or .co. */
  com: boolean
  why: string | null
  say: string | null
  /** Once its full check has run. */
  checked: {
    domains: { free: number; of: number }
    socials: { free: number; of: number }
  } | null
}

export type IdeaRound = {
  number: number
  /** What was asked for, past the first round. */
  request: string | null
  status: "generating" | "ready" | "failed"
  error: string | null
  names: IdeaName[]
}

export type Fate = { outcome: IdeaOutcome; count: number; examples: string[] }

export type IdeaView = {
  running: boolean
  failed: boolean
  /** 0 to 100 while names are being made. */
  progress: number
  /** What is being done now, while running. */
  step: string
  summary: string | null
  audience: string | null
  tone: string | null
  category: string | null
  /** Products the names keep away from, biggest first. */
  market: { name: string; scale: string }[]
  written: number
  kept: number
  /** Why the rest did not make the list, most common first. */
  fates: Fate[]
  rounds: IdeaRound[]
  /** Every name, newest round first. */
  names: IdeaName[]
  /** The name to lead with: the best of the newest finished round. */
  top: IdeaName | null
  /** The latest names written, while running: shown as they are checked. */
  recent: TraceIdea[]
  /** Whether the registry has answered for any name yet. */
  asked: boolean
  /** Every name written, by how it was made, for the curious. */
  all: { studio: TraceIdea["studio"]; ideas: TraceIdea[] }[]
}

export const listed = (idea: TraceIdea) =>
  idea.outcome === "listed" || idea.outcome === "alt_tld"

const key = (name: string) => name.toLowerCase()

/** The step a run is on, from what its trace holds so far. */
function stepOf(trace: RunTrace | null): string {
  if (!trace?.brief) return "Reading your idea…"
  if (!trace.market) return "Looking at who is already in your market…"
  if (!trace.ideas.length) return "Writing names…"
  if (trace.ideas.some((idea) => idea.outcome === null)) {
    return "Asking the registry about each .com…"
  }
  if (!trace.ideas.some((idea) => idea.score != null)) {
    return "Putting the free ones in order…"
  }
  return "Finishing the list…"
}

function tally(rows: { available: boolean | null }[]) {
  const known = rows.filter((row) => row.available !== null)
  return {
    free: known.filter((row) => row.available).length,
    of: known.length,
  }
}

export function ideaView(
  header: SearchHeader,
  data: Pick<SearchResultsPayload, "items" | "pending">
): IdeaView {
  const rounds = [...(header.rounds ?? [])].sort((a, b) => a.number - b.number)
  // The first round's trace is the brief and the market, whatever came later.
  const first = rounds[0]?.trace ?? null
  const items = new Map<string, Item>(
    data.items.map((item) => [key(item.name), item])
  )
  const pending = new Map<string, PendingName>(
    data.pending.map((item) => [key(item.name), item])
  )
  const seen = new Set<string>()

  const built: IdeaRound[] = rounds.map((round) => {
    const ideas = (round.trace?.ideas ?? [])
      .filter(listed)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    const drawing = new Set((round.trace?.drawing ?? []).map(key))
    const names: IdeaName[] = []
    for (const idea of ideas) {
      if (seen.has(key(idea.name))) continue
      seen.add(key(idea.name))
      const item = items.get(key(idea.name))
      const waiting = pending.get(key(idea.name))
      const mark = item?.mark ?? waiting?.mark ?? null
      names.push({
        name: item?.name ?? waiting?.name ?? idea.name,
        round: round.number,
        mark,
        drawing: !mark?.art && drawing.has(key(idea.name)),
        com: idea.outcome === "listed",
        why: idea.why ?? null,
        say: idea.say ?? null,
        checked: item
          ? { domains: tally(item.domains), socials: tally(item.socials) }
          : null,
      })
    }
    return {
      number: round.number,
      request: round.request,
      status: round.status,
      error: round.error,
      names,
    }
  })

  const ideas = rounds.flatMap((round) => round.trace?.ideas ?? [])
  const fates = new Map<IdeaOutcome, string[]>()
  for (const idea of ideas) {
    if (!idea.outcome || listed(idea)) continue
    fates.set(idea.outcome, [...(fates.get(idea.outcome) ?? []), idea.name])
  }

  const studios = new Map<TraceIdea["studio"], TraceIdea[]>()
  for (const idea of ideas) {
    studios.set(idea.studio, [...(studios.get(idea.studio) ?? []), idea])
  }

  const latest = rounds.at(-1)
  const running =
    header.generation.status === "generating" ||
    rounds.some((round) => round.status === "generating")
  const done = [...built].reverse().find((round) => round.names.length)
  const names = [...built].reverse().flatMap((round) => round.names)
  const brief = first?.brief ?? null
  const market = header.brief_attributes?.market ?? first?.market ?? null

  return {
    running,
    failed:
      !running &&
      (header.generation.status === "failed" || latest?.status === "failed"),
    progress: header.generation.progress,
    step: stepOf(latest?.trace ?? null),
    summary: brief?.summary ?? header.brief_summary ?? null,
    audience: brief?.audience ?? null,
    tone: brief?.tone ?? null,
    category: brief?.category ?? null,
    market: (market?.ranked ?? []).map((row) => ({
      name: row.name,
      scale: row.scale,
    })),
    written: ideas.length,
    kept: names.length,
    fates: [...fates.entries()]
      .map(([outcome, list]) => ({
        outcome,
        count: list.length,
        examples: list.slice(0, 3),
      }))
      .sort((a, b) => b.count - a.count),
    rounds: built,
    recent: (latest?.trace?.ideas ?? []).slice(-24),
    asked: ideas.some((idea) => idea.outcome !== null),
    names,
    top: done?.names[0] ?? null,
    all: [...studios.entries()].map(([studio, list]) => ({
      studio,
      ideas: list,
    })),
  }
}
