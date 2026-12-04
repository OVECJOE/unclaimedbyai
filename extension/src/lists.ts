/** Names picked up while browsing: a highlighted list, and the shortlist. */

export const LIMIT = 5
const SHORTLIST_MAX = 30
const NAME = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .&'-]{1,59}$/u

/** The names in a highlighted list, or none if it reads as a sentence. */
export function splitNames(text: string): string[] {
  const parts = text
    .split(/[\n,;|•·]+|\s{2,}|\t/)
    .map((part) => part.replace(/^\s*(\d+[.)]|[-*])\s*/, "").trim())
    .filter(Boolean)
  if (parts.length < 2) return []
  const names = parts.filter(
    (part) => NAME.test(part) && part.split(/\s+/).length <= 3
  )
  if (names.length !== parts.length) return []
  return [...new Map(names.map((name) => [name.toLowerCase(), name])).values()]
}

export async function shortlist(): Promise<string[]> {
  const { shortlist: saved } = await chrome.storage.local.get("shortlist")
  return Array.isArray(saved) ? (saved as string[]) : []
}

export async function saveNames(names: string[]): Promise<void> {
  const all = [...names, ...(await shortlist())]
  const unique = new Map<string, string>()
  for (const name of all) {
    if (!unique.has(name.toLowerCase())) unique.set(name.toLowerCase(), name)
  }
  await chrome.storage.local.set({
    shortlist: [...unique.values()].slice(0, SHORTLIST_MAX),
  })
}

export async function dropName(name: string): Promise<void> {
  await chrome.storage.local.set({
    shortlist: (await shortlist()).filter((item) => item !== name),
  })
}

export const compareHref = (names: string[]) =>
  `/compare?${new URLSearchParams(names.slice(0, LIMIT).map((name) => ["name", name]))}`
