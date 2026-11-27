const CONFIGURED_API_ORIGIN = process.env.NEXT_PUBLIC_API_URL

if (!CONFIGURED_API_ORIGIN && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Without it every request points at localhost and the app builds broken."
  )
}

export const API_ORIGIN = CONFIGURED_API_ORIGIN ?? "http://127.0.0.1:8007"

// Browser and server both call the API origin directly. There is no
// same-origin rewrite: proxying every call through the frontend host
// burned its serverless CPU on pure pass-through. The session cookie is
// scoped to the shared parent domain by the API (COOKIE_DOMAIN), so it
// reaches both the frontend host and the API host.
const DEFAULT_BASE = API_ORIGIN

export class ApiError extends Error {
  status: number
  /** Seconds the server asked us to wait (Retry-After), when it sent one. */
  retryAfter: number | null
  constructor(
    status: number,
    message: string,
    retryAfter: number | null = null
  ) {
    super(message)
    this.status = status
    this.retryAfter = retryAfter
  }
}

type RequestOptions = {
  method?: string
  body?: unknown
  timeoutMs?: number
  headers?: Record<string, string>
  base?: string
  signal?: AbortSignal
}

/** FastAPI errors arrive as a string, or as a list of validation
 *  entries ({loc, msg}) — render the list readable instead of hiding it
 *  behind "Request failed". */
function readableDetail(detail: unknown): string | null {
  if (typeof detail === "string" && detail.trim()) return detail
  if (Array.isArray(detail)) {
    const parts = detail.flatMap((entry) => {
      if (!entry || typeof entry !== "object" || !("msg" in entry)) return []
      const loc = Array.isArray(entry.loc)
        ? entry.loc
            .filter(
              (part: unknown) =>
                part !== "body" && part !== "query" && part !== "path"
            )
            .join(" ")
        : ""
      return [loc ? `${loc}: ${entry.msg}` : String(entry.msg)]
    })
    if (parts.length) return parts.join("; ")
  }
  return null
}

export async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    body,
    timeoutMs = 30000,
    headers = {},
    base = DEFAULT_BASE,
    signal,
  }: RequestOptions = {}
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const onAbort = () => controller.abort()
  signal?.addEventListener("abort", onAbort, { once: true })
  try {
    const res = await fetch(`${base}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as {
        detail?: unknown
      } | null
      const message = readableDetail(data?.detail) ?? "Request failed"
      // Only the delta-seconds form of Retry-After is worth parsing
      // here; the rate limiter always sends it that way.
      const rawRetry = res.headers.get("retry-after")?.trim() ?? ""
      const retryAfter = /^\d+$/.test(rawRetry)
        ? Math.min(Number(rawRetry), 3600)
        : null
      throw new ApiError(res.status, message, retryAfter)
    }
    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (signal?.aborted) throw new ApiError(0, "Request canceled.")
    throw new ApiError(0, "Could not reach the API. Try again in a moment.")
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener("abort", onAbort)
  }
}

export function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function isCanceled(error: unknown): boolean {
  return error instanceof ApiError && error.message === "Request canceled."
}

export function isShortageError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 402
}

export type ApiUser = {
  id: number
  email: string
  full_name: string | null
  avatar_url: string | null
  searches_left: number
  credits: number
}

export type NameCandidate = {
  name: string
  rationale: string
}

export type SearchItem = {
  id: number
  query: string
  category: string
  name_count: number
  created_at: string
  top: { name: string; score: number; tier: string } | null
  preview_names: string[]
}

export type SearchList = {
  items: SearchItem[]
  total: number
  page: number
  page_size: number
}

export type NameItem = {
  id: number
  name: string
  about: string | null
  latest_check: {
    public_id: string
    attempt_no: number
    overall_score: number
    overall_risk_level: "excellent" | "good" | "okay" | "poor"
    judgment?: string
    pillars?: {
      pillar_type: string
      score: number
      verdict: string
      items_checked: number
      items_passed: number
    }[]
  } | null
}

export type BriefAttributes = {
  summary?: string
  audience?: string
  tone?: string
  category?: string
}

export type SearchDetail = SearchItem & {
  names: NameItem[]
  brief_summary?: string | null
  brief_attributes?: BriefAttributes | null
}

export type AttemptItem = {
  attempt_no: number
  public_id: string
  overall_score: number
  overall_risk_level: "excellent" | "good" | "okay" | "poor"
  created_at: string
}

export type CheckReport = {
  id: string
  attempt_no: number
  overall_score: number
  overall_risk_level: "excellent" | "good" | "okay" | "poor"
  judgment: string
  scoring_version: string
  created_at: string
  pillars: {
    pillar_type: string
    score: number
    verdict: string
    items_checked: number
    items_passed: number
  }[]
  domains: { domain: string; tld: string; status: string; checked_at: string }[]
  socials: {
    platform: string
    handle: string
    status: string
    checked_at: string
  }[]
  ai: {
    model: string | null
    association_category: string | null
    association: string | null
    collision_confidence: number | null
    /** Existing names the model says look or sound like this one. */
    similar_brands?: { name: string; what: string }[]
    error: string | null
    checked_at: string
  }[]
  /** App Store matches; null on checks made before apps were looked at. */
  apps?: {
    status: "ok" | "unavailable"
    matches: {
      title: string
      seller: string
      genre: string
      url: string
      match: "exact" | "near"
      /** Does a similar job, so it counts as a collision. */
      related: boolean
    }[]
  } | null
}

export function getMe(timeoutMs?: number): Promise<ApiUser> {
  return apiRequest<ApiUser>("/api/v1/me", { timeoutMs })
}

export function requestMagicLink(
  email: string,
  cfTurnstileToken?: string,
  next?: string
): Promise<{ sent: boolean }> {
  return apiRequest("/api/v1/auth/magic-link", {
    method: "POST",
    body: { email, cf_turnstile_token: cfTurnstileToken, next },
  })
}

export function logout(): Promise<{ signed_out: boolean }> {
  return apiRequest("/api/v1/auth/logout", { method: "POST" })
}

export function directCheck(input: {
  name: string
  anon_session_id?: string
  cf_turnstile_token?: string
}): Promise<{ search_id: number; name_id: number }> {
  return apiRequest("/api/v1/checks/direct", {
    method: "POST",
    body: input,
    timeoutMs: 20000,
  })
}

export function generateNames(
  brief: string,
  count = 12,
  style?: string
): Promise<{ brief: string; candidates: NameCandidate[] }> {
  return apiRequest("/api/v1/generate", {
    method: "POST",
    body: { brief, count, ...(style ? { style } : {}) },
    timeoutMs: 90000,
  })
}

export type FilledSearch = {
  id: number
  query: string
  category: string
  generation: {
    status: "generating" | "ready" | "failed"
    progress: number
    error: string | null
  }
  created_at: string
  searches_left?: number
}

export function generateFilledSearch(input: {
  query: string
  category?: string
  style?: string
  count?: number
  anon_session_id?: string
  cf_turnstile_token?: string
}): Promise<FilledSearch> {
  return apiRequest<FilledSearch>("/api/v1/searches/generate", {
    method: "POST",
    body: input,
    timeoutMs: 120000,
  })
}

export function createSearch(input: {
  query: string
  category?: string
  anon_session_id?: string
  cf_turnstile_token?: string
  // Set when the search was started from an idea, so the search hangs off
  // the idea that produced it.
  idea_id?: string
}): Promise<SearchItem & { searches_left?: number }> {
  return apiRequest("/api/v1/searches", {
    method: "POST",
    body: input,
    timeoutMs: 15000,
  })
}

export function listSearches(page = 1, pageSize = 10): Promise<SearchList> {
  return apiRequest<SearchList>(
    `/api/v1/searches?page=${page}&page_size=${pageSize}`
  )
}

export function getSearch(searchId: number): Promise<SearchDetail> {
  return apiRequest<SearchDetail>(`/api/v1/searches/${searchId}`)
}

export type SearchHeader = {
  id: number
  query: string
  category: string
  name_count: number
  checked_count: number
  generation: {
    status: "generating" | "ready" | "failed"
    progress: number
    error: string | null
  }
  brief_summary?: string | null
  brief_attributes?: BriefAttributes | null
  created_at: string
}

export function getSearchHeader(
  searchId: number,
  anonSessionId?: string,
  signal?: AbortSignal
): Promise<SearchHeader> {
  const sid = anonSessionId ? `?anon_session_id=${anonSessionId}` : ""
  return apiRequest<SearchHeader>(`/api/v1/searches/${searchId}/header${sid}`, {
    signal,
  })
}

export type SearchSummaryPayload = {
  total: number
  pass_count: number
  pass_rate: number
  overall: number
  grading: Record<"Excellent" | "Good" | "Okay" | "Poor", number>
  top_pick: { name: string; score: number; tier: string } | null
}

export function getSearchSummary(
  searchId: number,
  anonSessionId?: string,
  signal?: AbortSignal
): Promise<SearchSummaryPayload> {
  const sid = anonSessionId ? `?anon_session_id=${anonSessionId}` : ""
  return apiRequest<SearchSummaryPayload>(
    `/api/v1/searches/${searchId}/summary${sid}`,
    { signal }
  )
}

export type PendingName = {
  id: number
  name: string
  job: {
    status: "queued" | "running" | "succeeded" | "failed" | "canceled"
    progress: number
    current_step: string | null
    error: string | null
    snapshot?: {
      domains?: { tld: string; available: boolean }[]
      socials?: { platform: string; available: boolean }[]
      ai?: {
        models: { model: string; ok: boolean }[]
        verdict: "clean" | "minor" | "hard" | null
      }
    } | null
  } | null
}

export type SearchResultsPayload = {
  items: {
    id: number
    name: string
    about: string | null
    score: number
    tier: string
    // null = the check could not tell (unknown/error/rate-limited).
    // Rendering that as "taken" was a confident lie.
    domains: { tld: string; available: boolean | null }[]
    socials: { platform: string; available: boolean | null }[]
    aiAssociation: string
  }[]
  pending: PendingName[]
}

export function getSearchResults(
  searchId: number,
  options?: {
    availableOnly?: boolean
    sort?: string
    q?: string
    anonSessionId?: string
    signal?: AbortSignal
  }
): Promise<SearchResultsPayload> {
  const params = new URLSearchParams()
  if (options?.anonSessionId)
    params.set("anon_session_id", options.anonSessionId)
  if (options?.availableOnly) params.set("available_only", "true")
  if (options?.sort) params.set("sort", options.sort)
  if (options?.q) params.set("q", options.q)
  const query = params.toString()
  return apiRequest<SearchResultsPayload>(
    `/api/v1/searches/${searchId}/results${query ? `?${query}` : ""}`,
    { signal: options?.signal }
  )
}

export function claimSearches(
  anonSessionId: string
): Promise<{ claimed: number }> {
  return apiRequest("/api/v1/searches/claim", {
    method: "POST",
    body: { anon_session_id: anonSessionId },
  })
}

export function createName(
  searchId: number,
  input: {
    name: string
    about?: string
    anon_session_id?: string
    cf_turnstile_token?: string
  }
): Promise<NameItem> {
  return apiRequest<NameItem>(`/api/v1/searches/${searchId}/names`, {
    method: "POST",
    body: input,
  })
}

export type CheckEnqueued = {
  attempt_no: number
  status: string
}

export function runCheck(
  nameId: number,
  input: {
    tlds?: string[]
    platforms?: string[]
    anon_session_id?: string
    cf_turnstile_token?: string
  }
): Promise<CheckEnqueued> {
  return apiRequest<CheckEnqueued>(`/api/v1/names/${nameId}/checks`, {
    method: "POST",
    body: input,
    timeoutMs: 15000,
  })
}

export function cancelCheck(
  nameId: number,
  input: { anon_session_id?: string } = {}
): Promise<{ canceled: boolean }> {
  return apiRequest<{ canceled: boolean }>(
    `/api/v1/names/${nameId}/checks/cancel`,
    { method: "POST", body: input, timeoutMs: 15000 }
  )
}

export function checkAllNames(
  searchId: number,
  input: {
    anon_session_id?: string
    name_ids?: number[]
    cf_turnstile_token?: string
  } = {}
): Promise<{ queued: number; skipped: number }> {
  return apiRequest<{ queued: number; skipped: number }>(
    `/api/v1/searches/${searchId}/check-all`,
    { method: "POST", body: input, timeoutMs: 15000 }
  )
}

export function cancelAllChecks(
  searchId: number,
  input: { anon_session_id?: string } = {}
): Promise<{ canceled: number }> {
  return apiRequest<{ canceled: number }>(
    `/api/v1/searches/${searchId}/check-all/cancel`,
    { method: "POST", body: input, timeoutMs: 15000 }
  )
}

export function listChecks(nameId: number): Promise<AttemptItem[]> {
  return apiRequest<AttemptItem[]>(`/api/v1/names/${nameId}/checks`)
}

export function getReport(publicId: string): Promise<CheckReport> {
  return apiRequest<CheckReport>(`/api/v1/reports/${publicId}`)
}

export function searchByQuery(query: string): Promise<SearchDetail> {
  return apiRequest<SearchDetail>(
    `/api/v1/searches/by-query?q=${encodeURIComponent(query)}`
  )
}

export type Pack = {
  slug: string
  title: string
  credits: number
  price_minor: number
  currency: string
}

export type PlanInfo = {
  tier: string
  title: string
  max_sandboxes: number
  max_searches: number
  max_checks_per_name: number
  max_generation_runs: number
  watchlist_enabled: boolean
  used_sandboxes: number
  used_searches: number
  used_generation_runs: number
  credits: number
}

export function getPlan(): Promise<PlanInfo> {
  return apiRequest<PlanInfo>("/api/v1/plan")
}

export function listPacks(): Promise<Pack[]> {
  return apiRequest<Pack[]>("/api/v1/packs")
}

export function createCheckout(
  packSlug: string,
  returnTo?: string
): Promise<{ checkout_url: string }> {
  return apiRequest("/api/v1/checkout", {
    method: "POST",
    body: { pack_slug: packSlug, return_to: returnTo },
  })
}

export function createProCheckout(returnTo?: string): Promise<{
  checkout_url: string
  subscription_id: string
}> {
  return apiRequest("/api/v1/checkout/pro", {
    method: "POST",
    body: { return_to: returnTo },
  })
}

/** Stripe's hosted portal: pause, cancel, card changes. Subscribers
 *  only; free accounts get 404 and should never see this button. */
export function createPortalSession(): Promise<{ url: string }> {
  return apiRequest("/api/v1/portal", { method: "POST" })
}

export type SignalProfile = {
  skills: string | null
  time_available: string | null
  budget: string | null
  audience: string | null
  business_model: string | null
  industries: string | null
  target_customer: string | null
  tech_comfort: string | null
}

export type SandboxRunStatus = "idle" | "generating" | "failed"

export type Sandbox = {
  public_id: string
  name: string
  auto_created: boolean
  run_status: SandboxRunStatus
  run_error: string | null
  signals: Partial<SignalProfile>
  idea_count: number
  search_count: number
  created_at: string
}

export type SandboxDetail = Sandbox & {
  ideas: Idea[]
}

export type IdeaCanvas = {
  audience: string | null
  wedge: string | null
  model: string | null
}

export type BuildPromptState = "missing" | "generating" | "ready" | "failed"

export type BuildPrompt = {
  status: BuildPromptState
  prompt: string | null
  error: string | null
}

export type Idea = {
  public_id: string
  title: string
  concept: string
  canvas: IdeaCanvas | null
  category: string
  status: string
  position: number
  pinned: boolean
  build_prompt_status?: BuildPromptState
  // Omitted on the wire when the idea has no search yet, which the
  // API's exclude-none contract produces, hence the optional marker.
  search_id?: number | null
  created_at: string
}

export type ResearchSection = {
  summary?: string
  error?: string
  cause?: string
  sources?: string[]
  competitors?: { name: string; pricing?: string; note?: string }[]
  signals?: string[]
  channels?: { channel: string; note?: string }[]
  paths?: { model: string; price?: string; note?: string }[]
}

export type Research = {
  status: "generating" | "ready" | "failed"
  error: string | null
  competitors: ResearchSection | null
  demand: ResearchSection | null
  audience_channels: ResearchSection | null
  monetization: ResearchSection | null
  summary: string | null
}

export function getSignalProfile(): Promise<SignalProfile> {
  return apiRequest<SignalProfile>("/api/v1/me/signals")
}

export function saveSignalProfile(
  profile: Partial<SignalProfile>
): Promise<SignalProfile> {
  return apiRequest<SignalProfile>("/api/v1/me/signals", {
    method: "PUT",
    body: profile,
  })
}

export type SandboxList = {
  items: Sandbox[]
  total: number
  page: number
  page_size: number
}

export type SandboxListParams = {
  page?: number
  page_size?: number
  q?: string
  filter?: "all" | "ideas" | "searches" | "empty"
  sort?: "newest" | "oldest" | "name"
}

export function listSandboxes(
  params: SandboxListParams = {}
): Promise<SandboxList> {
  const query = new URLSearchParams()
  if (params.page) query.set("page", String(params.page))
  if (params.page_size) query.set("page_size", String(params.page_size))
  if (params.q) query.set("q", params.q)
  if (params.filter && params.filter !== "all")
    query.set("filter", params.filter)
  if (params.sort) query.set("sort", params.sort)
  const suffix = query.toString() ? `?${query.toString()}` : ""
  return apiRequest<SandboxList>(`/api/v1/sandboxes${suffix}`)
}

export type ActivityDay = {
  date: string
  searches: number
  checks: number
}

export type MeStats = {
  searches_used: number
  searches_limit: number
  sandboxes: number
  ideas: number
  checks: number
  credits: number
  activity: ActivityDay[]
}

export function getMeStats(): Promise<MeStats> {
  return apiRequest<MeStats>("/api/v1/me/stats")
}

export function createSandbox(input: {
  name: string
  signals?: Partial<SignalProfile>
  anon_session_id?: string
  cf_turnstile_token?: string
}): Promise<Sandbox> {
  return apiRequest<Sandbox>("/api/v1/sandboxes", {
    method: "POST",
    body: input,
  })
}

export function getSandbox(
  publicId: string,
  sid?: string
): Promise<SandboxDetail> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest<SandboxDetail>(`/api/v1/sandboxes/${publicId}${query}`)
}

export function updateSandbox(
  publicId: string,
  input: { name?: string; signals?: Partial<SignalProfile> },
  sid?: string
): Promise<Sandbox> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest<Sandbox>(`/api/v1/sandboxes/${publicId}${query}`, {
    method: "PATCH",
    body: input,
  })
}

export function deleteSandbox(publicId: string, sid?: string): Promise<void> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest(`/api/v1/sandboxes/${publicId}${query}`, {
    method: "DELETE",
  })
}

/** The undo behind the sandbox delete toast: clears the retire. */
export function restoreSandbox(publicId: string, sid?: string): Promise<void> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest(`/api/v1/sandboxes/${publicId}/restore${query}`, {
    method: "POST",
  })
}

export type PublicSearchStripItem = {
  query: string
  top_name: string
  top_score: number
  top_tier: string
  created_at: string
}

export type PublicSearchStripResponse = {
  items: PublicSearchStripItem[]
}

export async function getPublicSearchStrip(
  limit = 10,
  signal?: AbortSignal
): Promise<PublicSearchStripResponse> {
  return apiRequest<PublicSearchStripResponse>(
    `/api/v1/searches/public-top?limit=${encodeURIComponent(String(limit))}`,
    {
      signal,
    }
  )
}

export function deleteSearch(
  searchId: number,
  anonSessionId?: string
): Promise<void> {
  const query = anonSessionId
    ? `?anon_session_id=${encodeURIComponent(anonSessionId)}`
    : ""
  return apiRequest(`/api/v1/searches/${searchId}${query}`, {
    method: "DELETE",
  })
}

/** The undo behind the delete toast: clears the retire. Failed runs
 *  stay retired server-side, so this 404s for them by design. */
export function restoreSearch(
  searchId: number,
  anonSessionId?: string
): Promise<void> {
  const query = anonSessionId
    ? `?anon_session_id=${encodeURIComponent(anonSessionId)}`
    : ""
  return apiRequest(`/api/v1/searches/${searchId}/restore${query}`, {
    method: "POST",
  })
}

/** Rename: the brief is the title on every surface, so PATCH edits it. */
export function updateSearch(
  searchId: number,
  query: string,
  anonSessionId?: string
): Promise<void> {
  const search = anonSessionId
    ? `?anon_session_id=${encodeURIComponent(anonSessionId)}`
    : ""
  return apiRequest(`/api/v1/searches/${searchId}${search}`, {
    method: "PATCH",
    body: { query },
  })
}

export function addManualIdea(
  publicId: string,
  input: {
    title: string
    concept: string
    cf_turnstile_token?: string
  },
  sid?: string
): Promise<Idea> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest<Idea>(`/api/v1/sandboxes/${publicId}/ideas${query}`, {
    method: "POST",
    body: input,
  })
}

export function generateIdeas(
  publicId: string,
  input: {
    count: number
    seed?: string
    anon_session_id?: string
    cf_turnstile_token?: string
  },
  sid?: string
): Promise<{ run_status: SandboxRunStatus }> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest(`/api/v1/sandboxes/${publicId}/generate${query}`, {
    method: "POST",
    body: input,
  })
}

export function updateIdea(
  publicId: string,
  input: {
    title?: string
    concept?: string
    position?: number
    pinned?: boolean
    canvas?: IdeaCanvas
  },
  sid?: string
): Promise<Idea> {
  const query = sid ? `?sid=${encodeURIComponent(sid)}` : ""
  return apiRequest<Idea>(`/api/v1/ideas/${publicId}${query}`, {
    method: "PATCH",
    body: input,
  })
}

export function retryResearchSection(
  ideaId: string,
  section: string
): Promise<{ status: string; version: number }> {
  return apiRequest<{ status: string; version: number }>(
    `/api/v1/ideas/${ideaId}/research/sections/${section}`,
    { method: "POST" }
  )
}

export type Positioning = {
  audience?: string | null
  wedge?: string | null
  model?: string | null
}

export function suggestPositioning(ideaId: string): Promise<Positioning> {
  return apiRequest<Positioning>(
    `/api/v1/ideas/${ideaId}/research/positioning`,
    { method: "POST" }
  )
}

export function getBuildPrompt(ideaId: string): Promise<BuildPrompt> {
  return apiRequest<BuildPrompt>(`/api/v1/ideas/${ideaId}/build-prompt`)
}

export function startBuildPrompt(ideaId: string): Promise<BuildPrompt> {
  return apiRequest<BuildPrompt>(`/api/v1/ideas/${ideaId}/build-prompt`, {
    method: "POST",
  })
}

export function getResearch(ideaId: string): Promise<Research | null> {
  return apiRequest<Research | null>(`/api/v1/ideas/${ideaId}/research`)
}

export function startResearch(
  ideaId: string
): Promise<{ status: string; version: number }> {
  return apiRequest(`/api/v1/ideas/${ideaId}/research`, { method: "POST" })
}

export type OrderItem = {
  id: number
  status: string
  amount_minor: number
  currency: string
  paid_at: string | null
  created_at: string
  credits: number
  receipt_url: string | null
}

export function listOrders(): Promise<OrderItem[]> {
  return apiRequest<OrderItem[]>("/api/v1/orders")
}

export type LedgerEntry = {
  id: number
  unit: string
  delta: number
  reason: string
  note: string | null
  created_at: string
  /** The credit balance right after this entry; null for non-credit units. */
  balance_after: number | null
}

export type Ledger = {
  balance: number
  items: LedgerEntry[]
}

export function getLedger(): Promise<Ledger> {
  return apiRequest<Ledger>("/api/v1/me/ledger")
}

export type NotificationItem = {
  id: number
  watch_id: number
  name: string
  kind: string
  label: string
  created_at: string
}

/** Watch events newer than `afterId` (0 for "everything recent"). */
export function getNotifications(afterId = 0): Promise<NotificationItem[]> {
  return apiRequest<NotificationItem[]>(
    `/api/v1/notifications?after_id=${afterId}`
  )
}

export type Preferences = {
  report_ready: boolean
  payment_receipts: boolean
  product_updates: boolean
  watch_alerts: boolean
}

export function getPreferences(): Promise<Preferences> {
  return apiRequest<Preferences>("/api/v1/preferences")
}

export type ApiKeyItem = {
  id: number
  prefix: string
  name: string
  is_active: boolean
  last_used_at: string | null
  created_at: string
}

export type ApiKeyPage = {
  items: ApiKeyItem[]
  total: number
  page: number
  page_size: number
}

export function listApiKeys(page = 1, pageSize = 20): Promise<ApiKeyPage> {
  return apiRequest<ApiKeyPage>(
    `/api/v1/api-keys?page=${page}&page_size=${pageSize}`
  )
}

export function createApiKey(name: string): Promise<{
  id: number
  key: string
  prefix: string
  name: string
}> {
  return apiRequest("/api/v1/api-keys", {
    method: "POST",
    body: { name },
  })
}

export function revokeApiKey(keyId: number): Promise<void> {
  return apiRequest(`/api/v1/api-keys/${keyId}`, { method: "DELETE" })
}

export type WatchEventItem = {
  id: number
  kind: "domain_taken" | "domain_released" | "handle_taken" | "handle_released"
  label: string
  created_at: string
}

export type WatchItem = {
  id: number
  name_id: number
  search_id: number
  name: string
  status: "clean" | "threatened"
  tlds: string[]
  platforms: string[]
  clean_since: string | null
  days_clean: number | null
  last_swept_at: string | null
  next_sweep_at: string | null
  created_at: string
  events: WatchEventItem[]
}

export type WatchList = {
  items: WatchItem[]
  total: number
  page: number | null
  page_size: number
  slots: { used: number; total: number }
}

export type WatchNameItem = {
  id: number
  name: string
  search_id: number
}

export function listWatches(params?: {
  q?: string
  status?: "clean" | "threatened"
  page?: number
  pageSize?: number
}): Promise<WatchList> {
  const search = new URLSearchParams()
  if (params?.q) search.set("q", params.q)
  if (params?.status) search.set("status", params.status)
  if (params?.page) search.set("page", String(params.page))
  if (params?.pageSize) search.set("page_size", String(params.pageSize))
  const query = search.toString()
  return apiRequest<WatchList>(`/api/v1/watches${query ? `?${query}` : ""}`)
}

export function listWatchNames(params?: {
  q?: string
}): Promise<{ items: WatchNameItem[] }> {
  const search = new URLSearchParams()
  if (params?.q) search.set("q", params.q)
  const query = search.toString()
  return apiRequest(`/api/v1/watches/names${query ? `?${query}` : ""}`)
}

export type CheckedNameItem = {
  name_id: number
  search_id: number
  name: string
  query: string
  score: number | null
  tier: "excellent" | "good" | "okay" | "poor" | null
  checked_at: string | null
  search_date: string
  watch_id: number | null
}

export type CheckedList = {
  items: CheckedNameItem[]
  total: number
  page: number
  page_size: number
}

export function listCheckedNames(params?: {
  q?: string
  watched?: "0" | "1"
  tier?: string
  sort?: "recent" | "score" | "name"
  page?: number
  pageSize?: number
}): Promise<CheckedList> {
  const search = new URLSearchParams()
  if (params?.q) search.set("q", params.q)
  if (params?.watched) search.set("watched", params.watched)
  if (params?.tier) search.set("tier", params.tier)
  if (params?.sort) search.set("sort", params.sort)
  if (params?.page) search.set("page", String(params.page))
  if (params?.pageSize) search.set("page_size", String(params.pageSize))
  const query = search.toString()
  return apiRequest<CheckedList>(
    `/api/v1/names/checked${query ? `?${query}` : ""}`
  )
}

export function addWatch(input: {
  search_id: number
  name: string
  tlds?: string[]
  platforms?: string[]
}): Promise<WatchItem> {
  return apiRequest<WatchItem>("/api/v1/watches", {
    method: "POST",
    body: input,
    timeoutMs: 15000,
  })
}

export function removeWatch(watchId: number): Promise<void> {
  return apiRequest(`/api/v1/watches/${watchId}`, { method: "DELETE" })
}

export function updateWatch(
  watchId: number,
  input: { tlds?: string[]; platforms?: string[] }
): Promise<WatchItem> {
  return apiRequest<WatchItem>(`/api/v1/watches/${watchId}`, {
    method: "PATCH",
    body: input,
  })
}

export function sweepWatch(
  watchId: number
): Promise<{ events: number; status: "clean" | "threatened" }> {
  return apiRequest(`/api/v1/watches/${watchId}/sweep`, {
    method: "POST",
    timeoutMs: 60000,
  })
}

export type Publication = {
  published: boolean
  slug: string | null
  path: string | null
  title: string | null
  default_title: string
  author_name: string | null
  default_author_name: string | null
  show_avatar: boolean
  has_avatar: boolean
  note: string | null
  hidden_name_ids: number[]
  taken_down: boolean
  eligible: boolean
  reason: string | null
  min_names: number
}

export type PublicationInput = {
  title: string | null
  author_name: string | null
  show_avatar: boolean
  note: string | null
  hidden_name_ids: number[]
}

export function getPublication(searchId: number): Promise<Publication> {
  return apiRequest<Publication>(`/api/v1/searches/${searchId}/publication`)
}

export function savePublication(
  searchId: number,
  input: PublicationInput
): Promise<Publication> {
  return apiRequest<Publication>(`/api/v1/searches/${searchId}/publication`, {
    method: "PUT",
    body: input,
  })
}

export function unpublish(searchId: number): Promise<Publication> {
  return apiRequest<Publication>(`/api/v1/searches/${searchId}/publication`, {
    method: "DELETE",
  })
}
