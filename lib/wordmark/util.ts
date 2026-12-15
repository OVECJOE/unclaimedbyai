/** A number rounded for drawing: one decimal place. */
export const n = (value: number) => Math.round(value * 10) / 10

/** A small stable number made from text, so a name always draws the same. */
export function hash(text: string): number {
  let value = 2166136261
  for (const char of text) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

/** The number a name's drawn symbols are seeded with. */
export const seedFor = (name: string) =>
  hash(name.toLowerCase().replace(/[^a-z]/g, ""))
