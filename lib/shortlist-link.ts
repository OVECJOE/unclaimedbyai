// A shortlist you can send. The link carries the names and what they
// scored on the day it was made, so it needs no account and no storage,
// and it is a snapshot: later changes to the search do not change it.
import { SITE_URL } from "@/lib/site"

export type SharedName = { name: string; score: number; com: boolean | null }
export type SharedShortlist = { brief: string; names: SharedName[] }

const LIMIT = 30

export function shortlistLink(list: SharedShortlist): string {
  const body = JSON.stringify({
    q: list.brief.slice(0, 200),
    n: list.names
      .slice(0, LIMIT)
      .map((one) => [one.name.slice(0, 40), one.score, one.com]),
  })
  return `${SITE_URL}/shortlist?d=${encodeURIComponent(body)}`
}

/** Reads a link back, trusting nothing in it. */
export function readShortlist(raw: string | undefined): SharedShortlist | null {
  if (!raw || raw.length > 6000) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== "object" || data === null) return null
    const { q, n } = data as { q?: unknown; n?: unknown }
    if (typeof q !== "string" || !Array.isArray(n)) return null
    const names: SharedName[] = []
    for (const row of n.slice(0, LIMIT)) {
      if (!Array.isArray(row)) continue
      const [name, score, com] = row as unknown[]
      if (
        typeof name !== "string" ||
        !/^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,39}$/u.test(name)
      )
        continue
      if (typeof score !== "number" || score < 0 || score > 100) continue
      names.push({
        name,
        score: Math.round(score),
        com: typeof com === "boolean" ? com : null,
      })
    }
    return names.length ? { brief: q.slice(0, 200), names } : null
  } catch {
    return null
  }
}
