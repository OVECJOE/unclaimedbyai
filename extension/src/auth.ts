/**
 * Signing in with an UnclaimedbyAI account: the site's OAuth, as any app
 * would use it. Chrome opens the authorize page in a window of its own and
 * hands the answer back to this extension only; the one-time code in it is
 * traded for tokens (see token.ts). There is no secret in the extension, so
 * PKCE is what ties the code to this install.
 */
import { forgetNotices, saveApiKey } from "./api"
import {
  CLIENT_ID,
  accessToken,
  hasTokens,
  refreshTokens,
  revokeTokens,
  saveTokens,
} from "./token"

const SITE = process.env.EXT_SITE_ORIGIN
const API = process.env.NEXT_PUBLIC_API_URL ?? ""

let signedIn = false
let onLost: () => void = () => {}

export function watchSignOut(listener: () => void): void {
  onLost = listener
}

async function lose(): Promise<void> {
  if (!signedIn) return
  signedIn = false
  await forgetNotices()
  onLost()
}

/** The site's own request functions go through fetch with a cookie; the
 *  panel's carry the account's token instead. */
const plainFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)
  if (!url.startsWith(`${API}/api/`)) return plainFetch(input, init)
  const token = await accessToken()
  if (!token) return asVisitor(input, init)
  const send = (bearer: string) => {
    const headers = new Headers(init?.headers)
    headers.set("Authorization", `Bearer ${bearer}`)
    return plainFetch(input, { ...init, headers })
  }
  let response = await send(token)
  if (response.status === 401) {
    // Expired early, or revoked: one new token, one more try.
    const renewed = await refreshTokens(token)
    if (renewed) response = await send(renewed)
    if (response.status === 401) {
      // Revoked from the Account page, or the account is gone.
      await saveTokens(null)
      await saveApiKey(null)
      await lose()
    }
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
  signedIn = (await accessToken()) !== null
  return signedIn
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

export async function signIn(): Promise<void> {
  const state = crypto.randomUUID()
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)))
  const challenge = base64url(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
    )
  )
  const redirectUri = chrome.identity.getRedirectURL("oauth")
  const query = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce: crypto.randomUUID(),
    code_challenge: challenge,
    code_challenge_method: "S256",
  })
  const back = await chrome.identity.launchWebAuthFlow({
    url: `${API}/api/v1/oauth/authorize?${query}`,
    interactive: true,
  })
  const answer = new URL(back ?? "").searchParams
  const code = answer.get("code")
  if (answer.get("state") !== state || !code) {
    throw new Error("Sign-in did not finish.")
  }
  const response = await plainFetch(`${API}/api/v1/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: CLIENT_ID,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  })
  if (!response.ok) throw new Error("Sign-in did not finish. Try again.")
  await forgetNotices()
  await saveTokens(await response.json())
  signedIn = true
}

export async function signOut(): Promise<void> {
  if (await hasTokens()) {
    await revokeTokens()
  } else {
    // A key from before OAuth: end it on the server too.
    const key = await accessToken()
    if (key) {
      await plainFetch(`${API}/api/v1/connect/extension/token`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${key}` },
      }).catch(() => {})
    }
  }
  signedIn = false
  await forgetNotices()
  await saveApiKey(null)
}
