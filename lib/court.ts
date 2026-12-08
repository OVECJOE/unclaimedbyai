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

export type VerdictCount = {
  count: number
  verdict: "guilty" | "not_proven" | "dismissed"
  why: string
}

export type JurySplit = Record<string, Record<string, number>>

export type CourtVerdict = {
  counts: VerdictCount[]
  overall: string
  note: string
  sentence: string[]
  split: JurySplit
}

export type CourtRuling = {
  indict: boolean
  note: string
  counts: CourtCount[]
  verdict?: CourtVerdict
}

export type CourtState = "hearing" | "adjourned" | "trial" | "closed"

export type CourtOrder = {
  id: number
  ask: string
  state: string
  answer: { text?: string } | null
}

export type CaseBrief = {
  id: string
  brief: string
  state: string
  phase: string
  verdict: string | null
  needs_you: boolean
  created_at: string
}

export type CaseList = {
  cases: CaseBrief[]
  total: number
}

export type CourtStats = {
  month: string
  opened: number
  dismissed: number
  indicted: number
  verdicts: Record<string, number>
  trials: number
  visiting_trials: number
  spent_credits: number
  visiting_cost: number
  standing: Record<string, number>
  published: number
  trials_used: number
  max_trials: number
  trials_left: number
}

export type Judge = {
  key: string
  name: string
  model: string
  visiting: boolean
  temperament: string
}

export type DocketEntry = {
  slug: string
  brief: string
  verdict: string | null
  note: string | null
  published_at: string
}

export type CourtCase = {
  id: string
  brief: string
  state: CourtState
  phase: string
  judge_name: string
  published: string | null
  question: string | null
  deliberating: boolean
  /** The hearing or the jury has run far past its time and may be asked again. */
  stalled: boolean
  /** The count under examination, 1 to 3, and 4 for the defense. */
  count: number | null
  ruling: CourtRuling | null
  orders: CourtOrder[]
  events: CourtEvent[]
  exhibits: CourtExhibit[]
}

export function openCourt(brief: string, judge: string) {
  return apiRequest<{ id: string; state: CourtState }>("/api/v1/courts", {
    method: "POST",
    body: { brief, judge },
  })
}

export function theBench() {
  return apiRequest<Judge[]>("/api/v1/courts/judges")
}

export function publishCase(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/publish`,
    {
      method: "POST",
    }
  )
}

export function unpublishCase(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/publish`,
    {
      method: "DELETE",
    }
  )
}

export function theDocket() {
  return apiRequest<DocketEntry[]>("/api/v1/courts/docket")
}

export function aPublicCase(slug: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/docket/${encodeURIComponent(slug)}`
  )
}

export function getCourt(id: string) {
  return apiRequest<CourtCase>(`/api/v1/courts/${encodeURIComponent(id)}`)
}

export function bringToOrder(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/trial`,
    {
      method: "POST",
    }
  )
}

export function answerCase(id: string, text: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/answers`,
    {
      method: "POST",
      body: { text },
    }
  )
}

export function sitAsJuror(
  id: string,
  juror: { name: string; statement: string; votes: Record<string, string> }
) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/jurors`,
    {
      method: "POST",
      body: juror,
    }
  )
}

export function askForVerdict(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/verdict`,
    {
      method: "POST",
    }
  )
}

export function adjournCourt(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/adjourn`,
    {
      method: "POST",
    }
  )
}

export function resumeCourt(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/resume`,
    {
      method: "POST",
    }
  )
}

export function serveEvidence(id: string, orderId: number, text: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/orders/${orderId}/answer`,
    { method: "POST", body: { text } }
  )
}

export function myCourts(state = "", page = 1) {
  const params = new URLSearchParams()
  if (state) params.set("state", state)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return apiRequest<CaseList>(`/api/v1/courts${query ? `?${query}` : ""}`)
}

export function courtStats(month = "") {
  const query = month ? `?month=${encodeURIComponent(month)}` : ""
  return apiRequest<CourtStats>(`/api/v1/courts/stats${query}`)
}
