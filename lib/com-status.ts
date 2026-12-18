export type ComStatus = "free" | "taken" | "unknown"

/** The .com a name would use: "Light and Larch" is lightandlarch.com. */
export function comOf(name: string): string {
  return `${name.toLowerCase().replace(/[^a-z0-9-]/g, "")}.com`
}

/** Asks the .com registry about one name. Only its outright "no such
 *  domain" is free, and only a record is taken: an error or a timeout is
 *  neither. */
async function comStatus(name: string): Promise<ComStatus> {
  try {
    const res = await fetch(
      `https://rdap.verisign.com/com/v1/domain/${comOf(name)}`,
      { signal: AbortSignal.timeout(8000), next: { revalidate: 86400 } }
    )
    if (res.status === 404) return "free"
    return res.ok ? "taken" : "unknown"
  } catch {
    return "unknown"
  }
}

/** Asks about many names, a few at a time so the registry is not flooded. */
export async function comStatuses(
  names: string[]
): Promise<Map<string, ComStatus>> {
  const found = new Map<string, ComStatus>()
  for (let start = 0; start < names.length; start += 4) {
    const batch = names.slice(start, start + 4)
    const answers = await Promise.all(batch.map(comStatus))
    batch.forEach((name, index) => found.set(name, answers[index]))
  }
  return found
}
