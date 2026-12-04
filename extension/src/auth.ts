/**
 * Signing in with an UnclaimedbyAI account. Chrome opens the site's Connect
 * page in a window of its own and hands the answer back to this extension
 * only; the one-time code in it is traded for a key.
 */
import { forgetNotices, loadApiKey, saveApiKey } from "./api"

const SITE = process.env.EXT_SITE_ORIGIN
const API = process.env.NEXT_PUBLIC_API_URL ?? ""

let key: string | null = null
let onLost: () => void = () => {}

export function watchSignOut(listener: () => void): void {
  onLost = listener
}

/** The site's own request functions go through fetch with a cookie; the
 *  panel's carry its key instead. */
const plainFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)
  if (!url.startsWith(`${API}/api/`)) return plainFetch(input, init)
  if (!key) return asVisitor(input, init)
  const headers = new Headers(init?.headers)
  headers.set("Authorization", `Bearer ${key}`)
  const response = await plainFetch(input, { ...init, headers })
  if (response.status === 401) {
    // Revoked from the Account page, or the account is gone.
    key = null
    await saveApiKey(null)
    onLost()
  }
  return response
}

/** Without an account the browser's cookies speak for it, as on the site.
 *  When the API asks for the human check, it is solved on a site page and
 *  the request sent again. */
async function asVisitor(input: RequestInfo | URL, init?: RequestInit) {
  const response = await plainFetch(input, init)
  if (response.status !== 403) return response
  const body = await response
    .clone()
    .json()
    .catch(() => null)
  if (!String(body?.detail).includes("Human verification")) return response
  const passed = await passHuman().then(
    () => true,
    () => false
  )
  return passed ? plainFetch(input, init) : response
}

let passing: Promise<unknown> | null = null

/** One window, however many requests are waiting on it. */
function passHuman(): Promise<unknown> {
  const query = new URLSearchParams({
    redirect_uri: chrome.identity.getRedirectURL("human"),
  })
  passing ??= chrome.identity
    .launchWebAuthFlow({
      url: `${SITE}/connect/human?${query}`,
      interactive: true,
    })
    .finally(() => (passing = null))
  return passing
}

export async function restore(): Promise<boolean> {
  key = await loadApiKey()
  return key !== null
}

export async function signIn(): Promise<void> {
  const state = crypto.randomUUID()
  const query = new URLSearchParams({
    redirect_uri: chrome.identity.getRedirectURL("connect"),
    state,
  })
  const back = await chrome.identity.launchWebAuthFlow({
    url: `${SITE}/connect?${query}`,
    interactive: true,
  })
  const answer = new URL(back ?? "").searchParams
  if (answer.get("state") !== state) throw new Error("Sign-in did not finish.")
  const response = await plainFetch(`${API}/api/v1/connect/extension/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: answer.get("code") }),
  })
  if (!response.ok) throw new Error("Sign-in did not finish. Try again.")
  const { api_key } = (await response.json()) as { api_key: string }
  await forgetNotices()
  await saveApiKey(api_key)
  key = api_key
}

export async function signOut(): Promise<void> {
  await fetch(`${API}/api/v1/connect/extension/token`, {
    method: "DELETE",
  }).catch(() => {})
  key = null
  await forgetNotices()
  await saveApiKey(null)
}
