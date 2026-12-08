// The dismissed cases people chose to publish, for the public pages. Only
// real cases: with none published the section shows no cases at all.
import { API_ORIGIN } from "./api"
import type { DocketEntry } from "./court"

export async function loadDocket(limit = 3): Promise<DocketEntry[]> {
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/courts/docket`, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const entries = (await res.json()) as DocketEntry[]
    return entries.slice(0, limit)
  } catch {
    return []
  }
}
