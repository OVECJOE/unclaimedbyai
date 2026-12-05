export const CHALLENGE_PRIZE = "₦10,000"
/** End of 19 December 2026 in Lagos (UTC+1). */
export const CHALLENGE_CLOSES_AT = new Date("2026-12-19T22:59:59Z")
export const CHALLENGE_CLOSES_LABEL = "Dec 19"

export function challengeIsOpen(now: Date = new Date()): boolean {
  return now.getTime() <= CHALLENGE_CLOSES_AT.getTime()
}
