export type Tone = "ink" | "accent" | "bg" | "glyph"

export type Palette = {
  bg: string
  ink: string
  accent: string
  /** The symbol's colour on an icon tile, when it is not the ink. */
  glyph?: string
}

/**
 * Sixteen palettes of different moods, so a logo can suit its business and
 * not only our own colours. Each is checked for contrast: the name reads on
 * its background at 6 to 1 or better, and the accent stands out from it.
 * A model picks one by number (see app/services/marks.py in the API).
 */
export const PALETTES: Palette[] = [
  { bg: "#1B1530", ink: "#F6F3FF", accent: "#F2B84B" }, // midnight and gold
  { bg: "#F1EDFF", ink: "#231552", accent: "#6D3BE8" }, // lilac and violet
  { bg: "#FFF1E0", ink: "#2B1B14", accent: "#EA6240" }, // cream and coral
  { bg: "#0F2E24", ink: "#F1F7EC", accent: "#B6E04F" }, // forest and lime
  { bg: "#E6F2FF", ink: "#0B2250", accent: "#1561CE" }, // sky and navy
  { bg: "#FFE8EF", ink: "#3A0F26", accent: "#BE1B5E" }, // blush and berry
  { bg: "#1D2024", ink: "#F4F6F7", accent: "#3DDBA0" }, // charcoal and mint
  { bg: "#FFD83B", ink: "#16130A", accent: "#DE563F" }, // sun yellow and red
  { bg: "#0E6B6B", ink: "#F5FFFD", accent: "#FFE699" }, // teal and gold
  { bg: "#F3F7EE", ink: "#17341F", accent: "#4FAE6B" }, // paper and green
  { bg: "#10223F", ink: "#F4F7FC", accent: "#FF8A3D" }, // navy and orange
  { bg: "#FFE3D6", ink: "#3B1245", accent: "#A93091" }, // peach and plum
  { bg: "#FAFAF7", ink: "#15151A", accent: "#D32328" }, // paper and red
  { bg: "#0B4F6C", ink: "#FDF6E3", accent: "#F4B942" }, // ocean and sand
  { bg: "#F2F4F7", ink: "#1C2430", accent: "#189EAB" }, // graphite and teal
  { bg: "#6A1FE8", ink: "#FFFFFF", accent: "#FFD84D" }, // our violet and yellow
]

const channel = (hex: string, at: number) =>
  parseInt(hex.slice(at, at + 2), 16) / 255

export function luminance(hex: string): number {
  const f = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  return (
    0.2126 * f(channel(hex, 1)) +
    0.7152 * f(channel(hex, 3)) +
    0.0722 * f(channel(hex, 5))
  )
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export function mix(a: string, b: string, share: number): string {
  const part = (at: number) =>
    Math.round(
      parseInt(a.slice(at, at + 2), 16) * (1 - share) +
        parseInt(b.slice(at, at + 2), 16) * share
    )
      .toString(16)
      .padStart(2, "0")
  return `#${part(1)}${part(3)}${part(5)}`
}

/** The same logo the other way round: dark on white, or light on its own
 *  dark ink. The accent is deepened until it still shows on white. */
export function reverse(p: Palette): Palette {
  if (luminance(p.bg) < 0.25) {
    let accent = p.accent
    for (let n = 0; n < 8 && contrast(accent, "#FFFFFF") < 3; n += 1) {
      accent = mix(accent, p.bg, 0.2)
    }
    return { bg: "#FFFFFF", ink: p.bg, accent }
  }
  return { bg: p.ink, ink: p.bg, accent: p.accent }
}

/** The colour an icon's symbol takes on its accent tile: whichever of the
 *  palette's own colours is clearest there, or plain black or white if none
 *  is clear enough. */
export function onTile(p: Palette): string {
  const best = [p.bg, p.ink].sort(
    (a, b) => contrast(b, p.accent) - contrast(a, p.accent)
  )[0]
  if (contrast(best, p.accent) >= 3.5) return best
  return contrast("#000000", p.accent) >= contrast("#FFFFFF", p.accent)
    ? "#000000"
    : "#FFFFFF"
}

/** The colour a tone takes in a palette. */
export const colour = (tone: Tone, p: Palette) =>
  tone === "ink"
    ? p.ink
    : tone === "accent"
      ? p.accent
      : tone === "glyph"
        ? (p.glyph ?? p.ink)
        : p.bg
