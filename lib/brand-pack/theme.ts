/**
 * A brand's theme: the logo's three colours and typeface, grown into every
 * colour and font a website or app needs, in light and dark.
 *
 * The same theme feeds the previews on the page and the files in the brand
 * pack (tokens, DESIGN.md, the shadcn theme), so what a visitor sees is
 * what their tools will build.
 */
import type { Palette } from "@/lib/wordmark"
import {
  contrast,
  readableOn,
  toHex,
  toOklch,
  untilReadable,
} from "@/lib/brand-pack/colour"

export type Mode = {
  background: string
  foreground: string
  card: string
  muted: string
  mutedForeground: string
  border: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  ring: string
}

export type Typeface = {
  /** The Google Fonts family. */
  family: string
  /** Weights to load. */
  weights: number[]
  /** CSS fallback stack. */
  fallback: string
}

export type BrandTheme = {
  /** The logo's own colours, unchanged. */
  logo: Palette
  light: Mode
  dark: Mode
  heading: Typeface
  body: Typeface
  /** Corner radius, from how round the typeface is. */
  radius: string
}

const SANS = "ui-sans-serif, system-ui, sans-serif"
const SERIF = "ui-serif, Georgia, serif"
const MONO = "ui-monospace, monospace"

const face = (family: string, weights: number[], fallback = SANS) => ({
  family,
  weights,
  fallback,
})

/** Each logo typeface, and the body face that sits with it in running
 *  text and interface labels. Every family is free on Google Fonts. */
const FACES: Record<
  string,
  { heading: Typeface; body: Typeface; radius: string }
> = {
  outfit: {
    heading: face("Outfit", [500, 600, 700]),
    body: face("DM Sans", [400, 500, 600]),
    radius: "0.75rem",
  },
  outfitLight: {
    heading: face("Outfit", [300, 400, 600]),
    body: face("DM Sans", [400, 500, 600]),
    radius: "0.75rem",
  },
  sora: {
    heading: face("Sora", [500, 600, 700]),
    body: face("Inter", [400, 500, 600]),
    radius: "0.625rem",
  },
  figtree: {
    heading: face("Figtree", [600, 700, 800]),
    body: face("Figtree", [400, 500, 600]),
    radius: "0.75rem",
  },
  manrope: {
    heading: face("Manrope", [600, 700, 800]),
    body: face("Manrope", [400, 500, 600]),
    radius: "0.625rem",
  },
  bricolage: {
    heading: face("Bricolage Grotesque", [600, 700, 800]),
    body: face("Inter", [400, 500, 600]),
    radius: "0.5rem",
  },
  spaceGrotesk: {
    heading: face("Space Grotesk", [500, 600, 700]),
    body: face("Inter", [400, 500, 600]),
    radius: "0.375rem",
  },
  unbounded: {
    heading: face("Unbounded", [500, 600, 700]),
    body: face("DM Sans", [400, 500, 600]),
    radius: "1rem",
  },
  nunito: {
    heading: face("Nunito", [700, 800, 900]),
    body: face("Nunito", [400, 600, 700]),
    radius: "1rem",
  },
  fredoka: {
    heading: face("Fredoka", [500, 600, 700]),
    body: face("Nunito", [400, 600, 700]),
    radius: "1.25rem",
  },
  oswald: {
    heading: face("Oswald", [500, 600, 700]),
    body: face("Source Sans 3", [400, 600, 700]),
    radius: "0.25rem",
  },
  bebas: {
    heading: face("Bebas Neue", [400]),
    body: face("Source Sans 3", [400, 600, 700]),
    radius: "0.25rem",
  },
  playfair: {
    heading: face("Playfair Display", [600, 700, 800], SERIF),
    body: face("Source Sans 3", [400, 600, 700]),
    radius: "0.375rem",
  },
  fraunces: {
    heading: face("Fraunces", [500, 600, 700], SERIF),
    body: face("Figtree", [400, 500, 600]),
    radius: "0.5rem",
  },
  dmSerif: {
    heading: face("DM Serif Display", [400], SERIF),
    body: face("DM Sans", [400, 500, 600]),
    radius: "0.5rem",
  },
  cormorant: {
    heading: face("Cormorant Garamond", [500, 600, 700], SERIF),
    body: face("Source Sans 3", [400, 600, 700]),
    radius: "0.25rem",
  },
  instrument: {
    heading: face("Instrument Serif", [400], SERIF),
    body: face("Instrument Sans", [400, 500, 600]),
    radius: "0.5rem",
  },
  youngSerif: {
    heading: face("Young Serif", [400], SERIF),
    body: face("DM Sans", [400, 500, 600]),
    radius: "0.625rem",
  },
  robotoSlab: {
    heading: face("Roboto Slab", [500, 600, 700], SERIF),
    body: face("Roboto", [400, 500, 700]),
    radius: "0.375rem",
  },
  jetbrains: {
    heading: face("JetBrains Mono", [500, 600, 700], MONO),
    body: face("Inter", [400, 500, 600]),
    radius: "0.25rem",
  },
  pacifico: {
    heading: face("Pacifico", [400]),
    body: face("Nunito", [400, 600, 700]),
    radius: "1.25rem",
  },
}

/** One mode's colours from a background and a hue to tint the greys. */
function mode(
  background: string,
  foreground: string,
  accent: string,
  dark: boolean
): Mode {
  const bg = toOklch(background)
  // Greys carry a little of the page's own hue (the accent's when the page
  // is neutral), never enough to look tinted.
  const hue = bg.c > 0.006 ? bg.h : toOklch(accent).h
  const grey = (l: number, c = 0.012) => toHex({ l, c, h: hue })
  // A dark page keeps its colour in its cards and borders: midnight cards
  // on a midnight page, not grey ones.
  const tint = Math.min(bg.c * 0.85, 0.07)
  const shift = (by: number) => Math.min(0.99, Math.max(0.04, bg.l + by))
  const primary = untilReadable(accent, background, 3)
  return {
    background,
    foreground,
    card: dark ? grey(shift(0.04), tint) : "#FFFFFF",
    muted: dark ? grey(shift(0.07), tint) : grey(shift(-0.035), 0.012),
    mutedForeground: untilReadable(
      dark ? grey(0.72, 0.02) : grey(0.52, 0.02),
      background
    ),
    border: dark ? grey(shift(0.12), tint) : grey(shift(-0.08), 0.014),
    primary,
    primaryForeground: readableOn(primary, ["#FFFFFF", foreground, "#111111"]),
    secondary: dark ? grey(shift(0.09), tint + 0.01) : grey(shift(-0.05), 0.03),
    secondaryForeground: foreground,
    ring: primary,
  }
}

/** The brand's full theme from its logo. */
export function brandTheme(palette: Palette, font: string): BrandTheme {
  const accent = toOklch(palette.accent)
  const bg = toOklch(palette.bg)
  const ink = toOklch(palette.ink)
  // The darker and lighter of the logo's two base colours.
  const [deep, pale] =
    bg.l < ink.l ? [palette.bg, palette.ink] : [palette.ink, palette.bg]
  const deepL = toOklch(deep)
  const paleL = toOklch(pale)

  // Light mode sits on a near-white with a breath of the logo's pale
  // colour; its text is the logo's dark colour when that is dark enough.
  const lightBg = toHex({
    l: 0.985,
    c: Math.min(paleL.c, 0.012),
    h: paleL.c > 0.01 ? paleL.h : accent.h,
  })
  const lightFg =
    contrast(deep, lightBg) >= 7
      ? deep
      : toHex({ l: 0.2, c: Math.min(deepL.c, 0.04), h: deepL.h })

  // Dark mode uses the logo's dark colour itself when it is dark enough
  // to be a page, so a brand on midnight stays on midnight.
  const darkBg =
    deepL.l <= 0.3
      ? deep
      : toHex({ l: 0.18, c: Math.min(deepL.c, 0.03), h: deepL.h })
  const darkFg =
    contrast(pale, darkBg) >= 7
      ? pale
      : toHex({ l: 0.96, c: 0.008, h: accent.h })

  const faces = FACES[font] ?? FACES.outfit
  return {
    logo: palette,
    light: mode(lightBg, lightFg, palette.accent, false),
    dark: mode(darkBg, darkFg, palette.accent, true),
    heading: faces.heading,
    body: faces.body,
    radius: faces.radius,
  }
}

/** Every typeface pair a theme can have, for tools that need them all. */
export const ALL_FACES: { heading: Typeface; body: Typeface }[] =
  Object.values(FACES)

/** The weights the brand's artwork and guide are set in: headings at the
 *  weight a browser picks for plain text, body regular and a stronger one
 *  for labels. */
export function artWeights(theme: Pick<BrandTheme, "heading" | "body">) {
  const pick = (weights: number[]) =>
    weights.includes(400) ? 400 : (weights.find((w) => w > 400) ?? weights[0])
  const strong = (weights: number[]) =>
    weights.includes(600) ? 600 : weights[weights.length - 1]
  return {
    heading: pick(theme.heading.weights),
    body: pick(theme.body.weights),
    bodyStrong: strong(theme.body.weights),
  }
}

/** The Google Fonts stylesheet for a theme's two faces. */
export function fontsHref(theme: BrandTheme): string {
  const families = [theme.heading, theme.body]
    .filter(
      (one, index, all) =>
        all.findIndex((other) => other.family === one.family) === index
    )
    .map(
      (one) =>
        `family=${one.family.replace(/ /g, "+")}:wght@${[...new Set(one.weights)].sort((a, b) => a - b).join(";")}`
    )
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`
}

/** A font-family value for CSS. */
export function stack(face: Typeface): string {
  return `"${face.family}", ${face.fallback}`
}

/** Every colour of a mode as CSS custom properties, for previews. */
export function cssVars(theme: BrandTheme, which: "light" | "dark" = "light") {
  const colours = theme[which]
  return {
    "--b-bg": colours.background,
    "--b-fg": colours.foreground,
    "--b-card": colours.card,
    "--b-muted": colours.muted,
    "--b-muted-fg": colours.mutedForeground,
    "--b-border": colours.border,
    "--b-primary": colours.primary,
    "--b-primary-fg": colours.primaryForeground,
    "--b-secondary": colours.secondary,
    "--b-radius": theme.radius,
    "--b-heading": stack(theme.heading),
    "--b-body": stack(theme.body),
  } as React.CSSProperties
}
