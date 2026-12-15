import raw from "@/lib/wordmark/glyphs.json"

export const FONTS = raw as unknown as Record<string, FontData>
export type FontKey = string
export const FONT_KEYS = Object.keys(FONTS)

export type FontData = {
  upem: number
  xHeight: number
  capHeight: number
  ascender: number
  descender: number
  stem: number
  oBounds: number[]
  bounds: Record<string, number[]>
  glyphs: Record<string, { d: string; w: number }>
}

/** em of letter-spacing: tight, so the name reads as one shape. */
export const TRACKING: Record<string, number> = {
  outfit: -0.02,
  outfitLight: -0.01,
  sora: -0.025,
  figtree: -0.025,
  manrope: -0.025,
  bricolage: -0.03,
  spaceGrotesk: -0.03,
  unbounded: -0.02,
  nunito: -0.02,
  fredoka: -0.015,
  oswald: 0.005,
  bebas: 0.02,
  playfair: -0.01,
  fraunces: -0.015,
  dmSerif: -0.01,
  cormorant: 0,
  instrument: -0.005,
  youngSerif: -0.01,
  robotoSlab: -0.01,
  jetbrains: -0.01,
  pacifico: -0.01,
}

/** Typefaces whose letters can be rebuilt as a symbol (plain, even stems). */
export const REBUILDABLE = new Set([
  "outfit",
  "outfitLight",
  "sora",
  "figtree",
  "manrope",
  "bricolage",
  "spaceGrotesk",
  "unbounded",
  "nunito",
  "fredoka",
])
