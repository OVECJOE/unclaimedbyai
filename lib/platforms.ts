/** The profile addresses the checks look at, one per platform. */
const PROFILES: Record<string, [label: string, url: string]> = {
  github: ["GitHub", "https://github.com/{handle}"],
  x: ["X", "https://x.com/{handle}"],
  instagram: ["Instagram", "https://www.instagram.com/{handle}/"],
  tiktok: ["TikTok", "https://www.tiktok.com/@{handle}"],
  youtube: ["YouTube", "https://www.youtube.com/@{handle}"],
  linkedin: ["LinkedIn", "https://www.linkedin.com/company/{handle}"],
  reddit: ["Reddit", "https://www.reddit.com/user/{handle}/"],
  pinterest: ["Pinterest", "https://www.pinterest.com/{handle}/"],
  snapchat: ["Snapchat", "https://www.snapchat.com/add/{handle}"],
  threads: ["Threads", "https://www.threads.com/@{handle}"],
  telegram: ["Telegram", "https://t.me/{handle}"],
  telegrambot: ["Telegram bot", "https://t.me/{handle}bot"],
  twitch: ["Twitch", "https://www.twitch.tv/{handle}"],
  medium: ["Medium", "https://medium.com/@{handle}"],
  behance: ["Behance", "https://www.behance.net/{handle}"],
  dribbble: ["Dribbble", "https://dribbble.com/{handle}"],
  producthunt: ["Product Hunt", "https://www.producthunt.com/@{handle}"],
  discord: ["Discord", ""],
}

/** These turn automated visits away, so a report links to them instead of
 *  answering. The API keeps the same list (services/social.py). */
export const LINK_ONLY = [
  "linkedin",
  "snapchat",
  "medium",
  "behance",
  "producthunt",
]

export function platformName(platform: string): string {
  return PROFILES[platform]?.[0] ?? platform
}

export function profileUrl(platform: string, handle: string): string | null {
  const url = PROFILES[platform]?.[1]
  return url ? url.replace("{handle}", encodeURIComponent(handle)) : null
}
