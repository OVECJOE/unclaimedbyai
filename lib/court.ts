import { apiRequest } from "./api"

/** One case at Idea Court, as the API reports it. */

export type CourtEvent = {
  role: string
  phase: string
  text: string
}

export type CourtExhibit = {
  kind: string
  count: number | null
  payload: Record<string, unknown>
}

export type CourtCount = {
  count: number
  charge: string
  evidence: string[]
}

export type CourtRuling = {
  indict: boolean
  note: string
  counts: CourtCount[]
}

export type CourtState = "hearing" | "adjourned" | "trial" | "closed"

export type CourtCase = {
  id: string
  brief: string
  state: CourtState
  phase: string
  question: string | null
  ruling: CourtRuling | null
  events: CourtEvent[]
  exhibits: CourtExhibit[]
}

export function openCourt(brief: string, cf_turnstile_token?: string) {
  return apiRequest<{ id: string; state: CourtState }>("/courts", {
    method: "POST",
    body: { brief, cf_turnstile_token },
  })
}

export function getCourt(id: string) {
  return apiRequest<CourtCase>(`/courts/${encodeURIComponent(id)}`)
}

export function bringToOrder(id: string) {
  return apiRequest<CourtCase>(`/courts/${encodeURIComponent(id)}/trial`, {
    method: "POST",
  })
}

export function answerCase(id: string, text: string) {
  return apiRequest<CourtCase>(`/courts/${encodeURIComponent(id)}/answers`, {
    method: "POST",
    body: { text },
  })
}
