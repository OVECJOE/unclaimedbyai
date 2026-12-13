import { API_ORIGIN, apiRequest } from "./api"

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
  /** What this count is called at the case's stage. Old cases have none. */
  title?: string
  charge: string
  evidence: string[]
}

export type VerdictCount = {
  count: number
  title?: string
  /** How sure the court is, what would change it, and what it rests on. */
  confidence?: "low" | "medium" | "high"
  would_change?: string
  sources?: string[]
  /** True when the count rests on the judge's opinion alone. */
  opinion?: boolean
  /** Set when the judge ruled against the jury's majority. */
  moved?: { from: string; why: string }
  /** A problem the court's own check found in this count. */
  caveat?: string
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
  /** Each juror's own votes, by count. Cases heard before this was kept have none. */
  jurors?: {
    name: string
    votes: Record<string, string>
    reasons?: Record<string, string>
  }[]
  /** The court's own checks before it delivered the verdict. */
  checks?: { check: string; ok: boolean; note: string }[]
  disclaimer?: string
  /** What to do, one thing each, with a time and what counts as success. */
  orders?: { order: string; time: string; success: string }[]
  /** Which order matters most, and why the others can wait. */
  first_why?: string
  /** Risks in health, finance, children or legal that need a professional. */
  professional?: string[]
  /** What the defendant's rebuttal changed, when they made one. */
  rebuttal?: {
    text: string
    affected: number[]
    accepted: string
    rejected: string
    changes: { count: number; from: string; to: string; why: string }[]
  }
}

/** Where the case stands, judged from what exists and not from the pitch. */
export type CourtStage = {
  key: string
  label: string
  why: string
  goal: string
  success: string
  exists: string[]
  checked: string[]
  unchecked: string[]
  sensitive: string[]
}

/** A case the court could not yet charge, and what it needs to know. */
export type CourtClarify = {
  reason: "vague" | "nonsense" | "several"
  questions: string[]
  ideas: string[]
}

/** One trial of an idea, in the order they happened. */
export type CourtHistory = {
  id: string
  created_at: string
  appeal: boolean
  current: boolean
  overall: string | null
  state: string
  needs_more: boolean
  /** Earlier verdicts of this same case, replaced by a rebuttal. */
  versions: { version: number; overall: string }[]
}

export type CourtRuling = {
  indict: boolean
  note: string
  counts: CourtCount[]
  stage?: CourtStage
  clarify?: CourtClarify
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
  /** The court could not charge the case and asked for more. */
  needs_more: boolean
  /** False while a trial is under way. */
  deletable: boolean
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

/** A file the defendant brought, and what the court read in it. */
export type CourtFile = {
  id: number
  name: string
  kind: "document" | "audio" | "image"
  size: number
  state: "uploading" | "processing" | "ready" | "failed"
  note: string | null
  summary: string | null
  order_id: number | null
}

/** Someone already selling what the idea describes. */
export const SCALES = {
  leader: "Leader",
  established: "Established",
  niche: "Niche",
  new: "New",
} as const

export type Rival = {
  name: string
  url: string
  does: string
  /** How big it is in its market, from the web search. */
  scale?: keyof typeof SCALES
}

/** A speaker mid-turn, before it is on the record. */
export type Speaking = { role: string; react: string; question: string }

export type CourtCase = {
  id: string
  brief: string
  state: CourtState
  phase: string
  judge_name: string
  published: string | null
  question: string | null
  deliberating: boolean
  /** The court heard the last answer and is preparing its reply. */
  thinking: boolean
  /** The hearing or the jury has run far past its time and may be asked again. */
  stalled: boolean
  deletable: boolean
  /** The count under examination, 1 to 3, and 4 for the defense. */
  count: number | null
  ruling: CourtRuling | null
  orders: CourtOrder[]
  events: CourtEvent[]
  exhibits: CourtExhibit[]
  files: CourtFile[]
  /** The judge is weighing a rebuttal. */
  rebutting?: boolean
  can_rebut?: boolean
  history?: CourtHistory[]
}

/** The address of a case's live stream. */
export function courtStreamUrl(id: string) {
  return `${API_ORIGIN}/api/v1/courts/${encodeURIComponent(id)}/stream`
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

export function askForVerdict(id: string, closing = "") {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/verdict`,
    {
      method: "POST",
      body: { closing },
    }
  )
}

/** Answer the verdict once, free: only the counts it touches are retried. */
export function makeRebuttal(id: string, text: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/rebuttal`,
    { method: "POST", body: { text } }
  )
}

/** Bring new evidence to a tried idea: a new case, linked to this one. */
export function appealCase(id: string, newEvidence: string) {
  return apiRequest<{ id: string; state: CourtState }>(
    `/api/v1/courts/${encodeURIComponent(id)}/appeal`,
    { method: "POST", body: { new_evidence: newEvidence } }
  )
}

/** Say nothing more on the count being argued; it goes to the jury as is. */
export function restCount(id: string) {
  return apiRequest<CourtCase>(
    `/api/v1/courts/${encodeURIComponent(id)}/rest`,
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

export function deleteCourt(id: string) {
  return apiRequest<void>(`/api/v1/courts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export function removeFile(id: string, fileId: number) {
  return apiRequest<void>(
    `/api/v1/courts/${encodeURIComponent(id)}/files/${fileId}`,
    { method: "DELETE" }
  )
}

export function fileLink(id: string, fileId: number) {
  return apiRequest<{ url: string }>(
    `/api/v1/courts/${encodeURIComponent(id)}/files/${fileId}/link`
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
