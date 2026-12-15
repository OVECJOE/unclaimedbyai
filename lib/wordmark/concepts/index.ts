import type { El } from "@/lib/wordmark/drawing"
import { CONCEPTS } from "@/lib/wordmark/concepts/fixed"
import { MADE } from "@/lib/wordmark/concepts/made"

export { CONCEPTS }

const PLAIN = ["stack", "halves", "triangle", "petal"]

/** Every idea the name itself mentions, in the order it appears. The
 *  description is never read: it is full of ordinary words that say nothing
 *  about the name. */
export function mentioned(name: string): string[] {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const found: { id: string; at: number }[] = []
  for (const [id, concept] of Object.entries(CONCEPTS)) {
    for (const word of concept.words) {
      if (word.length < 3) continue
      const at = text.indexOf(word)
      if (at >= 0 && !found.some((hit) => hit.id === id)) found.push({ id, at })
    }
  }
  return found.sort((a, b) => a.at - b.at).map((hit) => hit.id)
}

/** The symbol for a name: one of the ideas in it, a different one on each
 *  look, or a plain shape when it mentions none. */
export function conceptFor(
  name: string,
  seed: number,
  step: number
): { id: string; els: El[] } {
  const ideas = mentioned(name)
  const id = ideas.length
    ? ideas[step % ideas.length]
    : PLAIN[(seed + step) % PLAIN.length]
  return { id, els: CONCEPTS[id].draw() }
}

export const MADE_IDS = Object.keys(MADE)

/** Every symbol a design can name. */
export const SYMBOL_IDS = [...Object.keys(CONCEPTS), ...MADE_IDS]

export function drawConcept(id: string, seed = 0): El[] | null {
  if (id in MADE) return MADE[id](seed)
  return CONCEPTS[id]?.draw() ?? null
}
