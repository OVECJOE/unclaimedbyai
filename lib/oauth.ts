// "Continue with UnclaimedbyAI": the confirm screen's calls and the list of
// apps an account is connected to.
import { apiRequest } from "./api"

export type PendingSignIn = {
  app: string
  email: string
  name: string | null
  /** They already said yes to this app once. */
  granted: boolean
  /** The app asked for a fresh sign-in, and this session is older. */
  sign_in_again: boolean
}

export type ConnectedApp = {
  client_id: string
  name: string
  connected_at: string
  last_used_at: string | null
}

export type ConnectedApps = { apps: ConnectedApp[]; total: number }

export function answerSignIn(
  request: string,
  answer: "approve" | "deny"
): Promise<{ redirect_to: string }> {
  return apiRequest(
    `/api/v1/oauth/requests/${encodeURIComponent(request)}/${answer}`,
    { method: "POST" }
  )
}

export function disconnectApp(clientId: string): Promise<void> {
  return apiRequest(`/api/v1/oauth/apps/${encodeURIComponent(clientId)}`, {
    method: "DELETE",
  })
}
