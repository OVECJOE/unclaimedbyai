import { apiRequest } from "./api"

export function approveExtension(redirectUri: string, state: string) {
  return apiRequest<{ redirect: string }>("/api/v1/connect/extension", {
    method: "POST",
    body: { redirect_uri: redirectUri, state },
  })
}

export function approveTelegram() {
  return apiRequest<{ url: string }>("/api/v1/connect/telegram", {
    method: "POST",
  })
}

export function passHumanCheck(token?: string) {
  return apiRequest<void>("/api/v1/connect/human", {
    method: "POST",
    body: { cf_turnstile_token: token },
  })
}
