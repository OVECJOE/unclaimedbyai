import { logout } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"

/**
 * Sign out from the browser, not from a server action: the session cookie
 * is scoped to the parent domain by the API, so only the API's own reply to
 * the browser can remove it.
 */
export async function signOut(): Promise<void> {
  try {
    await logout()
  } catch (error) {
    toastApiError(error, "Couldn't sign you out. Try again.")
    return
  }
  // A full load, so nothing rendered for the signed-in visitor survives.
  window.location.replace("/")
}
