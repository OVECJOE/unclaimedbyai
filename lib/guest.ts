import { apiRequest } from "./api"
import { getAnonSessionId } from "./anon"
import type { Design } from "./wordmark"

/** Where an idea chat stands for this browser. */
export type IdeaState = {
  id: string
  state:
    | "email"
    /** The names are being made; this browser holds the key to read them. */
    | "preview"
    | "locked"
    | "ready"
    | "not_started"
    | "used"
    | "has_account"
    /** The signed-in caller owns this search. */
    | "mine"
  brief: string | null
  /** Sent only to the browser that confirmed it. */
  email: string | null
  code_sent: boolean
  resend_in: number
  search_id: number | null
  failed: boolean
  other_id: string | null
  error: string | null
}

function graphics(): string {
  const gl = document.createElement("canvas").getContext("webgl")
  if (!gl) return ""
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const renderer = String(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  )
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return renderer
}

let cached: Record<string, string> | null = null

/** Details of this device that stay put between visits. The server keeps
 *  only a keyed hash of them, as a guard on the visitor cookie. */
export function deviceSignals(): Record<string, string> {
  if (cached) return cached
  // Sorted, so turning a phone sideways changes nothing.
  const sides = [window.screen.width, window.screen.height].sort(
    (a, b) => a - b
  )
  cached = {
    platform: navigator.platform,
    screen: `${sides.join("x")}x${window.screen.colorDepth}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages.join(","),
    cores: String(navigator.hardwareConcurrency ?? ""),
    graphics: graphics(),
  }
  return cached
}

const KEY = (id: string) => `uba-idea-key:${id}`

/** The key to the names made before any email, kept in this browser only. */
export function ideaKey(id: string): string | null {
  try {
    return localStorage.getItem(KEY(id))
  } catch {
    return null
  }
}

export async function createIdea(input: {
  brief: string
  cf_turnstile_token?: string
}): Promise<{ id: string; session: string | null }> {
  const made = await apiRequest<{ id: string; session: string | null }>(
    "/api/v1/guest-ideas",
    { method: "POST", body: input }
  )
  if (made.session) {
    try {
      localStorage.setItem(KEY(made.id), made.session)
    } catch {}
  }
  return made
}

const visit = <T>(id: string, step: string, body: object = {}) =>
  apiRequest<T>(`/api/v1/guest-ideas/${encodeURIComponent(id)}/${step}`, {
    method: "POST",
    body: { ...body, device: deviceSignals() },
    timeoutMs: 20000,
  })

export const openIdea = (id: string) => visit<IdeaState>(id, "open")

export const startIdea = (id: string) => visit<IdeaState>(id, "start")

export const sendIdeaCode = (
  id: string,
  input: { email?: string; cf_turnstile_token?: string }
) => visit<{ resend_in: number; debug_code: string | null }>(id, "code", input)

export const verifyIdeaCode = (id: string, code: string) =>
  visit<IdeaState>(id, "verify", { code })

/** Make or open the account for the confirmed address, in one step. */
export const signUpFromIdea = (id: string) =>
  visit<{ next: string }>(id, "sign-up")

/* Logos a visitor designs for a checked name ------------------------------ */

export type VisitorDesign = {
  /** Short id, for the link that shows the name with this logo. */
  id: string
  name: string
  design: Design
  brief: string | null
  created_at: string
}

/** A new logo for a checked name, for this visitor alone. A 401 means an
 *  email is needed first. */
export const makeDesign = (name: string, brief?: string) =>
  apiRequest<VisitorDesign>("/api/v1/designs", {
    method: "POST",
    body: {
      name,
      brief: brief || undefined,
      anon_session_id: getAnonSessionId(),
    },
    timeoutMs: 60000,
  })

export const myDesigns = (name: string) =>
  apiRequest<{ items: VisitorDesign[]; free_left: number }>(
    `/api/v1/designs/mine?name=${encodeURIComponent(name)}&anon_session_id=${getAnonSessionId()}`
  )

export const designInterest = (name: string) =>
  apiRequest<{ people: number }>(
    `/api/v1/designs/interest?name=${encodeURIComponent(name)}`
  )

export const getDesign = (id: string) =>
  apiRequest<VisitorDesign>(`/api/v1/designs/${encodeURIComponent(id)}`)

export const sendDesignCode = (input: {
  email: string
  name: string
  cf_turnstile_token?: string
}) =>
  apiRequest<{ id: string; resend_in: number; debug_code: string | null }>(
    "/api/v1/designs/code",
    {
      method: "POST",
      body: { ...input, device: deviceSignals() },
      timeoutMs: 20000,
    }
  )

export const verifyDesignCode = (id: string, code: string) =>
  apiRequest<{ state: "confirmed" | "has_account"; email: string }>(
    `/api/v1/designs/code/${encodeURIComponent(id)}/verify`,
    {
      method: "POST",
      body: {
        code,
        device: deviceSignals(),
        anon_session_id: getAnonSessionId(),
      },
      timeoutMs: 20000,
    }
  )
