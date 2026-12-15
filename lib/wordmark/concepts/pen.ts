import type { El } from "@/lib/wordmark/drawing"

/** The small drawing helpers every symbol is built from, in a 100 by 100 box. */
export const S = 13
export const line = (
  d: string,
  tone: "ink" | "accent" = "ink",
  sw = S
): El => ({
  tag: "path",
  d,
  fill: "none",
  stroke: tone,
  sw,
  cap: "round",
  join: "round",
})
export const solid = (d: string, tone: "ink" | "accent" = "accent"): El => ({
  tag: "path",
  d,
  fill: tone,
})
export const dot = (
  cx: number,
  cy: number,
  r: number,
  tone: "ink" | "accent" = "accent"
): El => ({
  tag: "circle",
  cx,
  cy,
  r,
  fill: tone,
})
export const ring = (
  cx: number,
  cy: number,
  r: number,
  tone: "ink" | "accent" = "ink",
  sw = S
): El => ({
  tag: "circle",
  cx,
  cy,
  r,
  fill: "none",
  stroke: tone,
  sw,
})

/** A small repeatable number stream, so a symbol built from a name's seed
 *  comes out the same every time for that name. */
export function stream(seed: number) {
  let state = seed >>> 0 || 1
  return (n: number) => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0
    state = Math.imul(state ^ (state >>> 13), 3266489917) >>> 0
    return ((state ^ (state >>> 16)) >>> 0) % n
  }
}
