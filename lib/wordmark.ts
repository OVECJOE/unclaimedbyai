/**
 * Wordmark styles. A name is set in one typeface, in flat colour, with tight
 * spacing and one small deliberate detail. The same name always gets the same
 * first style, and "try another" walks to the next. No effects, no gradients.
 */

export type FontKey =
  | "sora"
  | "spaceGrotesk"
  | "outfit"
  | "bricolage"
  | "fraunces"
  | "syne"
  | "unbounded"
  | "manrope"
  | "youngSerif"
  | "dmSerif"
  | "figtree"
  | "familjen"
  | "instrument"

export type Detail =
  "plain" | "accent-first" | "accent-last" | "accent-tail" | "stop" | "bar"

type FontSpec = {
  /** The weight the name is set in. */
  weight: number
  /** em of letter-spacing; the tighter, the more it reads as one shape. */
  tracking: number
  /** How wide a letter is, in em on average, to size a name to its tile. */
  width: number
  /** Capitalise the first letter, or set the name in lower case. */
  cases: ("lower" | "title")[]
}

export const FONTS: Record<FontKey, FontSpec> = {
  sora: {
    weight: 600,
    tracking: -0.045,
    width: 0.62,
    cases: ["lower", "title"],
  },
  spaceGrotesk: { weight: 600, tracking: -0.055, width: 0.6, cases: ["lower"] },
  outfit: {
    weight: 600,
    tracking: -0.04,
    width: 0.56,
    cases: ["lower", "title"],
  },
  bricolage: {
    weight: 700,
    tracking: -0.05,
    width: 0.58,
    cases: ["lower", "title"],
  },
  fraunces: { weight: 600, tracking: -0.035, width: 0.58, cases: ["title"] },
  syne: {
    weight: 700,
    tracking: -0.035,
    width: 0.66,
    cases: ["lower", "title"],
  },
  unbounded: { weight: 600, tracking: -0.045, width: 0.86, cases: ["lower"] },
  manrope: {
    weight: 800,
    tracking: -0.055,
    width: 0.6,
    cases: ["lower", "title"],
  },
  youngSerif: { weight: 400, tracking: -0.02, width: 0.56, cases: ["title"] },
  dmSerif: { weight: 400, tracking: -0.02, width: 0.52, cases: ["title"] },
  figtree: {
    weight: 800,
    tracking: -0.05,
    width: 0.56,
    cases: ["lower", "title"],
  },
  familjen: {
    weight: 700,
    tracking: -0.05,
    width: 0.54,
    cases: ["lower", "title"],
  },
  instrument: { weight: 400, tracking: -0.015, width: 0.44, cases: ["title"] },
}

export type Palette = {
  background: string
  ink: string
  accent: string
}

/** Brand violet with its light tint, deep violet, and champagne gold. */
export const PALETTES: Palette[] = [
  {
    background: "oklch(0.965 0.025 293)",
    ink: "oklch(0.27 0.11 293)",
    accent: "oklch(0.52 0.26 293)",
  },
  {
    background: "oklch(0.24 0.08 293)",
    ink: "oklch(0.97 0.012 293)",
    accent: "oklch(0.83 0.13 85)",
  },
  {
    background: "oklch(0.955 0.05 90)",
    ink: "oklch(0.25 0.09 293)",
    accent: "oklch(0.49 0.27 293)",
  },
  {
    background: "oklch(0.491 0.27 292.6)",
    ink: "oklch(0.99 0.008 293)",
    accent: "oklch(0.87 0.15 90)",
  },
  {
    background: "oklch(0.99 0.002 293)",
    ink: "oklch(0.2 0.02 293)",
    accent: "oklch(0.55 0.25 293)",
  },
]

const DETAILS: Detail[] = [
  "accent-last",
  "stop",
  "accent-tail",
  "bar",
  "accent-first",
  "plain",
]

export type Wordmark = {
  font: FontKey
  text: string
  tracking: number
  weight: number
  width: number
  palette: Palette
  detail: Detail
}

function hash(text: string): number {
  let value = 2166136261
  for (const char of text) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

const KEYS = Object.keys(FONTS) as FontKey[]

/** The wordmark for a name. Variant 0 is the first pick; each higher variant
 *  changes the typeface, colours and detail together, so no two repeat soon. */
export function wordmark(name: string, variant = 0): Wordmark {
  const clean = name.replace(/[^\p{L}\p{N}]/gu, "")
  const seed = hash(clean.toLowerCase())
  const step = Math.abs(variant)
  const font = KEYS[(seed + step * 5) % KEYS.length]
  const spec = FONTS[font]
  const caseWanted = spec.cases[(seed >>> 3) % spec.cases.length]
  const lower = clean.toLowerCase()
  const text =
    caseWanted === "title"
      ? lower.charAt(0).toUpperCase() + lower.slice(1)
      : lower
  const palette = PALETTES[((seed >>> 5) + step * 2) % PALETTES.length]
  const detail = DETAILS[((seed >>> 9) + step * 3) % DETAILS.length]
  return {
    font,
    text,
    tracking: spec.tracking,
    weight: spec.weight,
    width: spec.width,
    palette,
    detail,
  }
}

/** The font size, as a share of the tile's width, that fits the name. */
export function fit(mark: Wordmark, share = 0.82, ceiling = 0.26): number {
  const letters = mark.text.length + (mark.detail === "stop" ? 0.4 : 0)
  const size = share / (letters * (mark.width + mark.tracking))
  return Math.min(ceiling, size)
}
