/** The link from a launch carries ?ref=<code>. The code is kept in this
 *  browser until the visitor has an account and the credits are claimed. */
const KEY = "uba-ref"
const SEEN = "uba-ref-dismissed"
const INVITE = "uba-invite"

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

/** A friend's invite link carries ?invite=<code>. */
export function rememberInvite(): string | null {
  try {
    const fromLink = new URLSearchParams(window.location.search).get("invite")
    const code = fromLink?.trim().toLowerCase().slice(0, 40)
    if (code && /^[a-z0-9-]+$/.test(code)) localStorage.setItem(INVITE, code)
    return localStorage.getItem(INVITE)
  } catch {
    return null
  }
}

export function storedInvite(): string | null {
  try {
    return localStorage.getItem(INVITE)
  } catch {
    return null
  }
}

export function clearInvite() {
  try {
    localStorage.removeItem(INVITE)
  } catch {}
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
