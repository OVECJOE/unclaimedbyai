// The room's colours are the product's theme tokens, read from the page so the
// light and dark themes both carry through.
const NAMES = {
  paper: "--card",
  page: "--background",
  ink: "--foreground",
  soft: "--muted",
  line: "--border",
  mid: "--muted-foreground",
  accent: "--primary",
  accentInk: "--primary-foreground",
} as const

export type Palette = Record<keyof typeof NAMES, string>

export function palette(from: Element = document.documentElement): Palette {
  const g = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!
  const style = getComputedStyle(from)
  const out = {} as Palette
  for (const [name, token] of Object.entries(NAMES)) {
    g.clearRect(0, 0, 1, 1)
    g.fillStyle = "#fff"
    g.fillRect(0, 0, 1, 1)
    g.fillStyle = style.getPropertyValue(token)
    g.fillRect(0, 0, 1, 1)
    const [r, gr, b] = g.getImageData(0, 0, 1, 1).data
    out[name as keyof Palette] =
      "#" + [r, gr, b].map((v) => v.toString(16).padStart(2, "0")).join("")
  }
  return out
}

// The courtroom's own colours: the product's violet drawn out to a pale tint,
// on marble, gilded with champagne gold. These are scenery, so they stay the
// same in both themes; what you read or press takes the theme's tokens.
export const COURT = {
  // Lacquered panelling.
  wainscot: "#d5ccf4",
  panel: "#ebe6fb",
  deep: "#6f5aa8",
  // Marble and plaster.
  stone: "#fcfbff",
  plaster: "#f2effa",
  // Gilding.
  gold: "#dcba78",
  // Velvet.
  seat: "#9c80e4",
  felt: "#ded4fa",
  runner: "#a88fea",
  // The floor's marble, in two tones, and its veins.
  floor: ["#f8f6fd", "#e5def7"],
  vein: "#b3a6dc",
  // Outside, and lamplight.
  skyTop: "#8f83d8",
  skyLow: "#f7ddd0",
  city: "#7a6cab",
  moon: "#fff8ea",
  glow: "#ffe3b4",
  // Beyond the walls, and the lines that draw it all.
  air: "#f6f4fc",
  line: "#52427f",
  wig: "#fbf8f2",
}
