/** What the panel remembers for someone without an account. */

export async function rememberIdea(id: string): Promise<void> {
  await chrome.storage.local.set({ idea: id })
}

export async function lastIdea(): Promise<string | null> {
  const { idea } = await chrome.storage.local.get("idea")
  return typeof idea === "string" ? idea : null
}
