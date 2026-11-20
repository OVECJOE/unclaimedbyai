export const PENDING_PLAN_COOKIE = "uba-pending-plan"

// The API reads this cookie, and it now lives on a sibling subdomain, so
// the cookie must be scoped to the shared parent domain (e.g.
// ".unclaimedbyai.com"). Empty in local dev, where both are localhost.
const COOKIE_DOMAIN = process.env.NEXT_PUBLIC_COOKIE_DOMAIN
const domainAttr = COOKIE_DOMAIN ? `; domain=${COOKIE_DOMAIN}` : ""

export function writePlanCookie(plan: string): void {
  try {
    document.cookie = `${PENDING_PLAN_COOKIE}=${encodeURIComponent(plan)}; path=/${domainAttr}; max-age=3600; SameSite=Lax`
  } catch {
    // Storage unavailable; the plan link still carries context.
  }
}

export function clearPlanCookie(): void {
  try {
    document.cookie = `${PENDING_PLAN_COOKIE}=; path=/${domainAttr}; max-age=0; SameSite=Lax`
  } catch {
    // Nothing to clear.
  }
}
