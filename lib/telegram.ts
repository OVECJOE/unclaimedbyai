/** Our manager bot. Telegram opens its create-a-bot screen through it; we
 *  never read what it receives or ask for a created bot's token. */
const MANAGER = "unclaimedbyai_bot"

// 5 to 32 characters ending in "bot", starting with a letter.
const USERNAME = /^[a-z][a-z0-9_]{1,28}bot$/i

/** The username a name would get, or null if Telegram would not allow it. */
export function botUsername(name: string): string | null {
  const username = `${name.toLowerCase().replace(/[^a-z0-9_]/g, "")}bot`
  return USERNAME.test(username) ? username : null
}

/** Opens Telegram's create screen, filled in. Telegram says there whether
 *  the username is free, and lets the person type another. */
export function createBotUrl(username: string, name: string): string | null {
  if (!USERNAME.test(username)) return null
  const display = encodeURIComponent(name.slice(0, 64))
  return `https://t.me/newbot/${MANAGER}/${username}?name=${display}`
}
