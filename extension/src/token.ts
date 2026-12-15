/**
 * The extension's sign-in tokens, shared by the panel and the background
 * worker. Signing in is the site's OAuth (authorization code with PKCE, no
 * secret): the API hands back a 15-minute access token and a refresh token
 * that is swapped for a new pair each time it is used.
 *
 * Panel and worker both ask for tokens, so refreshing happens under a lock
 * and re-reads storage first: whichever gets there second finds the pair
 * the first one just stored, instead of spending the old refresh token
 * again, which the API would take as a stolen copy.
 *
 * Keys from before OAuth (`apiKey`) still work until their owner signs out.
 */
const API = process.env.NEXT_PUBLIC_API_URL ?? ""
export const CLIENT_ID = "extension"

type Stored = { access: string; refresh: string; expiresAt: number }

/** Refresh a little early, so a request never leaves with a dying token. */
const EARLY_MS = 60_000

async function read(): Promise<Stored | null> {
  const { oauth } = await chrome.storage.local.get("oauth")
  const found = oauth as Partial<Stored> | undefined
  return found &&
    typeof found.access === "string" &&
    typeof found.refresh === "string" &&
    typeof found.expiresAt === "number"
    ? (found as Stored)
    : null
}

export async function saveTokens(
  tokens: {
    access_token: string
    refresh_token: string
    expires_in: number
  } | null
): Promise<void> {
  if (!tokens) {
    await chrome.storage.local.remove("oauth")
    return
  }
  await chrome.storage.local.set({
    oauth: {
      access: tokens.access_token,
      refresh: tokens.refresh_token,
      expiresAt: Date.now() + tokens.expires_in * 1000,
    } satisfies Stored,
    // The old key is done with once the account has signed in again.
    apiKey: null,
  })
}

/** A key from before OAuth, when that is all there is. */
async function legacyKey(): Promise<string | null> {
  const { apiKey = null } = await chrome.storage.local.get("apiKey")
  return typeof apiKey === "string" && apiKey.startsWith("uba_live_")
    ? apiKey
    : null
}

/** The bearer to send now, or null when nobody is signed in. */
export async function accessToken(): Promise<string | null> {
  const stored = await read()
  if (!stored) return legacyKey()
  if (stored.expiresAt - Date.now() > EARLY_MS) return stored.access
  return refreshTokens()
}

/**
 * Swap the refresh token for a new pair. `rejected` is the access token a
 * request was just refused with: if storage already holds a different one,
 * somebody else refreshed and that is returned instead.
 */
export async function refreshTokens(rejected?: string): Promise<string | null> {
  const renewed: unknown = await navigator.locks.request(
    "uba-refresh",
    async () => {
      const stored = await read()
      if (!stored) return null
      const fresh = stored.expiresAt - Date.now() > EARLY_MS
      if (fresh && stored.access !== rejected) return stored.access
      try {
        const res = await fetch(`${API}/api/v1/oauth/token`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            grant_type: "refresh_token",
            client_id: CLIENT_ID,
            refresh_token: stored.refresh,
          }),
        })
        // Refused for good: revoked, disconnected, expired or replayed.
        if (res.status === 400 || res.status === 401) {
          await saveTokens(null)
          return null
        }
        if (!res.ok) return stillGood(stored)
        await saveTokens(await res.json())
        return (await read())?.access ?? null
      } catch {
        // Offline: keep what we have rather than sign anyone out.
        return stillGood(stored)
      }
    }
  )
  return typeof renewed === "string" ? renewed : null
}

function stillGood(stored: Stored): string | null {
  return stored.expiresAt > Date.now() ? stored.access : null
}

/** Whether this install holds OAuth tokens (as opposed to an old key). */
export async function hasTokens(): Promise<boolean> {
  return (await read()) !== null
}

/** Tell the API to forget the refresh token. Best effort. */
export async function revokeTokens(): Promise<void> {
  const stored = await read()
  if (!stored) return
  await fetch(`${API}/api/v1/oauth/revoke`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, token: stored.refresh }),
  }).catch(() => {})
  await saveTokens(null)
}
