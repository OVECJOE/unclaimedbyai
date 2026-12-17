/**
 * Colour maths for turning a logo's three colours into a full theme.
 *
 * Shades are made in OKLCH, where lightness is what the eye sees: two
 * colours with the same L look equally light whatever their hue, so a
 * border made at L 0.91 reads the same quiet grey in every brand.
 */

export type Oklch = { l: number; c: number; h: number }

function toLinear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

function fromLinear(channel: number): number {
  return channel <= 0.0031308
    ? channel * 12.92
    : 1.055 * channel ** (1 / 2.4) - 0.055
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function toOklch(hex: string): Oklch {
  const [r, g, b] = rgb(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(A, B)
  const h = c < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360
  return { l: L, c, h }
}

/** Linear sRGB of an OKLCH colour, possibly outside 0–1. */
function linear({ l: L, c, h }: Oklch): [number, number, number] {
  const A = c * Math.cos((h * Math.PI) / 180)
  const B = c * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const inGamut = (channels: number[]) =>
  channels.every((value) => value >= -1e-4 && value <= 1 + 1e-4)

/** The colour as hex, giving up chroma (never lightness or hue) until it
 *  fits on a screen. */
export function toHex(colour: Oklch): string {
  let c = colour.c
  let channels = linear({ ...colour, c })
  while (!inGamut(channels) && c > 0) {
    c = Math.max(0, c - 0.005)
    channels = linear({ ...colour, c })
  }
  return (
    "#" +
    channels
      .map((value) =>
        Math.round(Math.min(1, Math.max(0, fromLinear(value))) * 255)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
      .toUpperCase()
  )
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Of the candidates, the first that reads on the background at the ratio,
 *  else whichever reads best. */
export function readableOn(
  background: string,
  candidates: string[],
  ratio = 4.5
): string {
  const fit = candidates.find((one) => contrast(one, background) >= ratio)
  if (fit) return fit
  return [...candidates].sort(
    (a, b) => contrast(b, background) - contrast(a, background)
  )[0]
}

/** The colour moved in lightness until it reads on the background. */
export function untilReadable(
  colour: string,
  background: string,
  ratio = 4.5
): string {
  if (contrast(colour, background) >= ratio) return colour
  const start = toOklch(colour)
  const darker = luminance(background) > 0.18
  for (let step = 1; step <= 40; step++) {
    const l = start.l + (darker ? -step : step) * 0.02
    const next = toHex({ ...start, l: Math.min(0.98, Math.max(0.05, l)) })
    if (contrast(next, background) >= ratio) return next
  }
  return darker ? "#111111" : "#FFFFFF"
}
