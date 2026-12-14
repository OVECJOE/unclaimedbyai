/** The link from a launch carries ?ref=<code>. The code is kept in this
 *  browser until the visitor has an account and the credits are claimed. */
const KEY = "uba-ref"
const SEEN = "uba-ref-dismissed"

export function rememberRef(): string | null {
  try {
    const fromLink = new URLSearchParams(window.location.search).get("ref")
    const code = fromLink?.trim().toLowerCase().slice(0, 40)
    if (code && /^[a-z0-9_-]+$/.test(code)) localStorage.setItem(KEY, code)
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function storedRef(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function clearRef() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

export function bannerDismissed(): boolean {
  try {
    return sessionStorage.getItem(SEEN) === "1"
  } catch {
    return false
  }
}

export function dismissBanner() {
  try {
    sessionStorage.setItem(SEEN, "1")
  } catch {}
}
