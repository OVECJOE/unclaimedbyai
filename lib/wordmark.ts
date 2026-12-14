/**
 * Wordmark logos. A name is set as real letter shapes (outlines taken from a
 * font, see scripts/build_glyphs.py) and one letter is rebuilt as a small
 * symbol: a person-shaped i, a record-like o, an open u. That symbol also
 * becomes the app icon. Everything is flat colour, and the result is plain SVG
 * data so it can be shown and downloaded as the same drawing.
 */

import raw from "@/lib/wordmark-glyphs.json"
import { conceptFor, drawConcept } from "@/lib/wordmark-concepts"

const FONTS = raw as unknown as Record<string, FontData>
export type FontKey = string
export const FONT_KEYS = Object.keys(FONTS)

type FontData = {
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
const TRACKING: Record<string, number> = {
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
const REBUILDABLE = new Set([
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

export type Tone = "ink" | "accent" | "bg" | "glyph"

export type El =
  | {
      tag: "path"
      d: string
      fill?: Tone | "none"
      stroke?: Tone
      sw?: number
      cap?: "round" | "butt"
      join?: "round"
      transform?: string
    }
  | {
      tag: "circle"
      cx: number
      cy: number
      r: number
      fill?: Tone | "none"
      stroke?: Tone
      sw?: number
      transform?: string
    }
  | {
      tag: "rect"
      x: number
      y: number
      width: number
      height: number
      rx: number
      fill: Tone
    }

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

function luminance(hex: string): number {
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

function mix(a: string, b: string, share: number): string {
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
function reverse(p: Palette): Palette {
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
function onTile(p: Palette): string {
  const best = [p.bg, p.ink].sort(
    (a, b) => contrast(b, p.accent) - contrast(a, p.accent)
  )[0]
  if (contrast(best, p.accent) >= 3.5) return best
  return contrast("#000000", p.accent) >= contrast("#FFFFFF", p.accent)
    ? "#000000"
    : "#FFFFFF"
}

export type Placed = {
  els: El[]
  /** Left, top, right and bottom of the drawing, in font units. */
  box: [number, number, number, number]
}

type Symbol = {
  id: string
  /** Extra room the symbol needs beyond its letter. */
  extra: number
  draw: (f: FontData, letter: string, x: number) => Placed
}

const capsule = (
  x: number,
  top: number,
  bottom: number,
  sw: number,
  tone: Tone
): El => ({
  tag: "path",
  d: `M${x} ${top + sw / 2}L${x} ${bottom - sw / 2}`,
  stroke: tone,
  sw,
  cap: "round",
})

function bowl(f: FontData) {
  const [x0, y0, x1, y1] = f.oBounds
  return {
    cx: (x0 + x1) / 2,
    cy: -(y0 + y1) / 2,
    outer: (x1 - x0) / 2,
  }
}

/** One letter of the name rebuilt as a symbol. */
const SYMBOLS: Record<string, Symbol[]> = {
  i: [
    {
      // A small figure: a ring for the head, a dot beside it, a body below.
      id: "person",
      extra: 0.8,
      draw: (f, l, x) => {
        const s = f.stem
        const cx = x + (f.bounds[l][0] + f.bounds[l][2]) / 2
        const ring = -(f.xHeight + s * 0.45)
        return {
          els: [
            capsule(cx, -f.xHeight * 0.78, 0, s, "accent"),
            {
              tag: "circle",
              cx,
              cy: ring - s * 0.05,
              r: s * 0.62,
              fill: "none",
              stroke: "accent",
              sw: s * 0.34,
            },
            {
              tag: "circle",
              cx: cx + s * 1.05,
              cy: ring - s * 0.7,
              r: s * 0.5,
              fill: "accent",
            },
          ],
          box: [cx - s, ring - s * 1.5, cx + s * 1.6, 0],
        }
      },
    },
  ],
  o: [
    {
      id: "record",
      extra: 0,
      draw: (f, _l, x) => {
        const { cx, cy, outer } = bowl(f)
        const s = f.stem
        const rc = outer - s * 0.4
        return {
          els: [
            {
              tag: "circle",
              cx: x + cx,
              cy,
              r: rc,
              fill: "none",
              stroke: "ink",
              sw: s * 0.8,
            },
            { tag: "circle", cx: x + cx, cy, r: s * 0.42, fill: "accent" },
          ],
          box: [x + cx - outer, cy - outer, x + cx + outer, cy + outer],
        }
      },
    },
    {
      id: "split",
      extra: 0.15,
      draw: (f, _l, x) => {
        const { cx, cy, outer } = bowl(f)
        const s = f.stem
        const rc = outer - s * 0.45
        const lift = s * 0.35
        const X = x + cx
        return {
          els: [
            {
              tag: "path",
              d: `M${X} ${cy - rc}A${rc} ${rc} 0 0 0 ${X} ${cy + rc}`,
              stroke: "ink",
              sw: s * 0.9,
              cap: "butt",
              fill: "none",
            },
            {
              tag: "path",
              d: `M${X} ${cy - rc - lift}A${rc} ${rc} 0 0 1 ${X} ${cy + rc - lift}`,
              stroke: "accent",
              sw: s * 0.9,
              cap: "butt",
              fill: "none",
            },
          ],
          box: [X - outer, cy - outer - lift, X + outer, cy + outer],
        }
      },
    },
  ],
  u: [
    {
      // An open shape, like a padlock's shackle.
      id: "open",
      extra: 0,
      draw: (f, l, x) => arch(f, l, x, "u"),
    },
  ],
  n: [
    {
      id: "arch",
      extra: 0,
      draw: (f, l, x) => arch(f, l, x, "n"),
    },
  ],
  c: [
    {
      id: "core",
      extra: 0,
      draw: (f, _l, x) => {
        const { cx, cy, outer } = bowl(f)
        const s = f.stem
        const rc = outer - s * 0.45
        const X = x + cx
        const t = (44 * Math.PI) / 180
        const ex = X + rc * Math.cos(t)
        const dy = rc * Math.sin(t)
        return {
          els: [
            {
              tag: "path",
              d: `M${ex} ${cy - dy}A${rc} ${rc} 0 1 0 ${ex} ${cy + dy}`,
              stroke: "ink",
              sw: s * 0.9,
              cap: "round",
              fill: "none",
            },
            {
              tag: "circle",
              cx: X + rc * 0.1,
              cy,
              r: s * 0.42,
              fill: "accent",
            },
          ],
          box: [X - outer, cy - outer, X + outer, cy + outer],
        }
      },
    },
  ],
}

function arch(f: FontData, l: string, x: number, kind: "u" | "n"): Placed {
  const s = f.stem
  const [bx0, , bx1] = f.bounds[l]
  const xl = x + bx0 + s / 2
  const xr = x + bx1 - s / 2
  const r = (xr - xl) / 2
  if (kind === "u") {
    const cy = -s / 2 - r
    return {
      els: [
        {
          tag: "path",
          d: `M${xl} ${-f.xHeight + s / 2}L${xl} ${cy}A${r} ${r} 0 0 0 ${xr} ${cy}`,
          stroke: "ink",
          sw: s,
          cap: "round",
          fill: "none",
        },
        capsule(xr, -f.xHeight, -s * 0.2, s, "accent"),
      ],
      box: [x + bx0, -f.xHeight, x + bx1, 0],
    }
  }
  const cy = -f.xHeight + s / 2 + r
  return {
    els: [
      {
        tag: "path",
        d: `M${xl} ${-s / 2}L${xl} ${cy}A${r} ${r} 0 0 1 ${xr} ${cy}`,
        stroke: "ink",
        sw: s,
        cap: "round",
        fill: "none",
      },
      capsule(xr, cy - s * 0.3, 0, s, "accent"),
    ],
    box: [x + bx0, -f.xHeight, x + bx1, 0],
  }
}

export const LAYOUTS = [
  "inline",
  "stacked",
  "end",
  "badge",
  "plain",
  "letter",
] as const
export const CASES = ["lower", "upper", "title"] as const
export const FRAMES = ["none", "circle", "squircle", "hex", "diamond"] as const
export const CRAFTS = ["dot", "letter", "tint", "none"] as const
export type Craft = (typeof CRAFTS)[number]
export type Layout = (typeof LAYOUTS)[number]
export type Case = (typeof CASES)[number]
export type Frame = (typeof FRAMES)[number]

/** A mark an image model drew: filled shapes cropped to their edges. */
export type Art = {
  v: 1
  box: [number, number, number, number]
  paths: {
    d: string
    tone: "ink" | "accent" | "bg"
    dx?: number
    dy?: number
  }[]
}

/** How a model designed a name's logo, from the menu the web app can draw. */
export type Design = {
  symbol: string
  font: string
  palette: number
  layout?: Layout
  case?: Case
  frame?: Frame
  /** The one custom detail on a plain wordmark. */
  craft?: Craft
  /** A drawn mark, when someone asked for one. It replaces the symbol. */
  art?: Art
}

/** A design read from the server, or null when it is missing or is not
 *  something we can draw. The optional parts are dropped when unknown. */
function usable(design: Design | null | undefined): Design | null {
  if (!design) return null
  const art = validArt(design.art)
  const ok =
    design.font in FONTS &&
    drawConcept(design.symbol, 1) !== null &&
    Number.isInteger(design.palette) &&
    design.palette >= 0 &&
    design.palette < PALETTES.length
  // A name with only a drawing still gets a typeface and colours.
  if (!ok && !art) return null
  return {
    symbol: ok ? design.symbol : "spark",
    font: ok ? design.font : "outfit",
    palette: ok ? design.palette : 0,
    layout: LAYOUTS.includes(design.layout as Layout)
      ? design.layout
      : undefined,
    case: CASES.includes(design.case as Case) ? design.case : undefined,
    frame: FRAMES.includes(design.frame as Frame) ? design.frame : undefined,
    craft: CRAFTS.includes(design.craft as Craft) ? design.craft : undefined,
    art: art ?? undefined,
  }
}

const PATH_CHARS = /^[MmLlHhVvCcSsQqTtZz0-9eE+\-., \t\r\n]+$/

/** A drawing from the server, or null when it is not what we expect. Only
 *  path data of known characters is ever drawn. */
function validArt(art: Art | null | undefined): Art | null {
  if (!art || art.v !== 1 || !Array.isArray(art.paths) || !art.paths.length)
    return null
  const [x0, y0, x1, y1] = art.box ?? []
  if (![x0, y0, x1, y1].every(Number.isFinite) || x1 <= x0 || y1 <= y0)
    return null
  const ok = art.paths.every(
    (p) =>
      typeof p.d === "string" &&
      p.d.length < 80_000 &&
      PATH_CHARS.test(p.d) &&
      (p.tone === "ink" || p.tone === "accent" || p.tone === "bg")
  )
  return ok ? art : null
}

/** The drawing as shapes in the 100-unit box every symbol lives in. */
function artEls(art: Art): El[] {
  const [x0, y0, x1, y1] = art.box
  const w = x1 - x0
  const h = y1 - y0
  const k = 100 / Math.max(w, h)
  const tx = (100 - w * k) / 2 - x0 * k
  const ty = (100 - h * k) / 2 - y0 * k
  return art.paths.map((p) => ({
    tag: "path",
    d: p.d,
    // The main shapes read as the ink, the accent is for secondary ones: the
    // accent alone can be too pale on the ground.
    fill: p.tone === "accent" ? "ink" : p.tone === "ink" ? "accent" : p.tone,
    transform: `translate(${n(tx)} ${n(ty)}) scale(${Math.round(k * 1e5) / 1e5})${
      p.dx || p.dy ? ` translate(${p.dx ?? 0} ${p.dy ?? 0})` : ""
    }`,
  }))
}

export type Logo = {
  name: string
  font: FontKey
  palette: Palette
  symbol: string | null
  /** The idea the name's icon shows. */
  concept: string
  /** The icon's drawing, in a 100 by 100 box. */
  mark: El[]
  letters: El[]
  /** The symbol alone, or the first letter when the name has none. */
  glyph: Placed
  /** The shape of the app icon's tile. */
  tile: Frame
  /** The craft that was applied to the name. */
  crafted: Craft
  /** The smallest gap between two letters, in font units. */
  gap: number
  /** The same logo laid out in one line, for wide small spaces. */
  flat?: Logo
  /** The compact version: symbol over the name, for square spaces. */
  compact?: Logo
  box: [number, number, number, number]
}

function hash(text: string): number {
  let value = 2166136261
  for (const char of text) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

/** The outline of a frame, in a box starting at x, y and s wide. */
function frameShape(
  frame: Frame,
  x: number,
  y: number,
  s: number,
  tone: Tone
): El {
  const p = (u: number, v: number) => `${n(x + u * s)} ${n(y + v * s)}`
  const d =
    frame === "diamond"
      ? `M${p(0.5, 0)}L${p(1, 0.5)}L${p(0.5, 1)}L${p(0, 0.5)}Z`
      : frame === "hex"
        ? `M${p(0.5, 0)}L${p(0.933, 0.25)}L${p(0.933, 0.75)}L${p(0.5, 1)}L${p(0.067, 0.75)}L${p(0.067, 0.25)}Z`
        : frame === "circle"
          ? `M${p(0.5, 0)}A${n(s / 2)} ${n(s / 2)} 0 1 1 ${p(0.5, 1)}A${n(s / 2)} ${n(s / 2)} 0 1 1 ${p(0.5, 0)}Z`
          : `M${p(0.26, 0)}L${p(0.74, 0)}Q${p(1, 0)} ${p(1, 0.26)}L${p(1, 0.74)}Q${p(1, 1)} ${p(0.74, 1)}L${p(0.26, 1)}Q${p(0, 1)} ${p(0, 0.74)}L${p(0, 0.26)}Q${p(0, 0)} ${p(0.26, 0)}Z`
  return { tag: "path", d, fill: tone }
}

/** Places a 100-unit drawing at x, y and size, keeping any turn it has. */
function mount(
  els: El[],
  x: number,
  y: number,
  size: number,
  one = false
): El[] {
  const k = size / 100
  return els.flatMap((el): El[] => {
    if (el.tag === "rect") return []
    const placed = `translate(${n(x)} ${n(y)}) scale(${n(k * 1000) / 1000})${el.transform ? ` ${el.transform}` : ""}`
    return [
      {
        ...el,
        transform: placed,
        ...(one && el.fill && el.fill !== "none"
          ? { fill: "glyph" as Tone }
          : {}),
        ...(one && el.stroke ? { stroke: "glyph" as Tone } : {}),
      },
    ]
  })
}

const WEIGHT_CASE: Case[] = ["lower", "lower", "lower", "upper", "title"]

/** The logo for a name. Variant 0 is the first pick; each higher one changes
 *  the typeface, layout, letter case and colours. */
export function logo(name: string, variant = 0, given?: Design | null): Logo {
  const main = build(name, variant, given)
  if (main.stacked) main.flat = build(name, variant, given, "inline")
  main.compact = main.stacked ? main : build(name, variant, given, "stacked")
  return main
}

function build(
  name: string,
  variant: number,
  given?: Design | null,
  force?: Layout
): Logo & { stacked?: boolean } {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const seed = hash(text)
  const step = Math.abs(variant)
  // A designed name opens with its design; its next look rebuilds a letter.
  // After that, every look comes from the rules.
  const design = step < 2 ? usable(given) : null
  const font = design
    ? design.font
    : FONT_KEYS[(seed + step * 5) % FONT_KEYS.length]
  const f = FONTS[font]
  const palette = design
    ? PALETTES[design.palette]
    : PALETTES[((seed >>> 4) + step) % PALETTES.length]

  // Which letter becomes the symbol: any that has one, never the same twice
  // in a row as people try another look.
  const spots = [...text].flatMap((c, i) => (SYMBOLS[c] ? [i] : []))
  const at = spots.length ? spots[((seed >>> 7) + step) % spots.length] : -1
  const choices = at >= 0 ? SYMBOLS[text[at]] : []
  const symbol = choices.length
    ? choices[((seed >>> 11) + Math.floor(step / 2)) % choices.length]
    : null
  const canRebuild = !!symbol && REBUILDABLE.has(font)

  // The idea the icon shows.
  // A drawn mark stays whichever look is shown: other looks change the
  // typeface, colours and layout around it.
  const drawn = usable(given)?.art ?? null
  const idea = drawn
    ? { id: "drawn", els: artEls(drawn) }
    : design
      ? { id: design.symbol, els: drawConcept(design.symbol, seed)! }
      : (() => {
          const found = conceptFor(text, seed, step)
          return { id: found.id, els: drawConcept(found.id, seed) ?? found.els }
        })()

  let layout: Layout
  let letterCase: Case
  let frame: Frame
  if (design) {
    layout = design.layout ?? "plain"
    letterCase = design.case ?? "lower"
    frame = design.frame ?? "none"
  } else {
    // Most rule-made logos are a plain wordmark with one crafted detail.
    const roll = ((seed >>> 9) + step) % 8
    layout =
      roll < 4
        ? "plain"
        : (["inline", "stacked", "end", "badge"] as const)[roll - 4]
    letterCase = WEIGHT_CASE[((seed >>> 13) + step) % WEIGHT_CASE.length]
    frame = FRAMES[((seed >>> 3) + step) % FRAMES.length]
  }
  if (force) layout = force
  // The one crafted detail on a plain wordmark. A designed name's next look
  // moves on to the next detail.
  const hasDot = !!f.glyphs.i0 && text.includes("i")
  const available = CRAFTS.filter(
    (c) =>
      c === "tint" ||
      c === "none" ||
      (c === "dot" && hasDot) ||
      (c === "letter" && canRebuild)
  ).filter((c) => c !== "none")
  let craft: Craft =
    design?.craft ?? available[((seed >>> 2) + 0) % available.length]
  if (step === 1 && design)
    craft =
      available[((available as Craft[]).indexOf(craft) + 1) % available.length]
  if (craft !== "none" && !(available as Craft[]).includes(craft))
    craft = available[0]
  if (layout === "plain" && craft === "letter") layout = "letter"
  if (layout === "letter" && !canRebuild) layout = "plain"
  // A drawn mark is a whole symbol: it stands beside the name, uncropped by
  // a frame, and the name carries no extra detail.
  if (drawn) {
    craft = "none"
    frame = "none"
    if (!force && layout !== "stacked" && layout !== "inline") layout = "inline"
  }
  if (layout === "letter") letterCase = "lower"
  if (font === "pacifico" && letterCase === "upper") letterCase = "title"

  const shown = [...text].map((c, i) =>
    letterCase === "upper" || (letterCase === "title" && i === 0)
      ? c.toUpperCase()
      : c
  )
  const upper = letterCase === "upper"
  const gap = (TRACKING[font] ?? -0.02) * f.upem + (upper ? 0.07 * f.upem : 0)
  const base = upper ? f.capHeight : f.xHeight
  const onAccent = layout === "badge"
  const wordCraft = layout === "plain" ? craft : "none"
  const dotAt = wordCraft === "dot" ? text.indexOf("i") : -1
  const tintAt = wordCraft === "tint" ? (seed >>> 6) % text.length : -1

  // Set the word.
  const word: El[] = []
  let x = 0
  let top = -base
  let bottom = 0
  let glyph: Placed = { els: idea.els, box: [0, 0, 100, 100] }
  let symbolId: string | null = null
  // Letters are never allowed to touch: if tightening would close the gap
  // between two shapes below this, they are pushed apart.
  const MIN_GAP = 22
  let prevRight = -Infinity
  let tightest = Infinity
  for (let i = 0; i < shown.length; i += 1) {
    const c = shown[i]
    const g = f.glyphs[c]
    const b = f.bounds[c]
    if (i > 0) {
      const need = prevRight + MIN_GAP - (x + b[0])
      if (need > 0) x += need
      tightest = Math.min(tightest, x + b[0] - prevRight)
    }
    prevRight = x + b[2] + (layout === "letter" && i === at ? 0 : 0)
    top = Math.min(top, -b[3])
    bottom = Math.max(bottom, -b[1])
    if (layout === "letter" && i === at && symbol) {
      const placed = symbol.draw(f, c, x)
      word.push(...placed.els)
      glyph = placed
      symbolId = symbol.id
      top = Math.min(top, placed.box[1])
      bottom = Math.max(bottom, placed.box[3])
      x += g.w + symbol.extra * f.stem + gap
    } else if (i === dotAt && f.glyphs.i0 && f.bounds.i0) {
      // The dot of the i becomes the symbol.
      const z = f.bounds.i0
      // The space the dot had, measured from the letter itself.
      const room = b[3] - z[3]
      const dotSize = Math.min(room * 1.55, f.xHeight * 0.7)
      word.push({
        tag: "path",
        d: f.glyphs.i0.d,
        fill: "ink",
        transform: `translate(${x} 0)`,
      })
      // Its base sits where the old dot's base did, and it grows upward.
      const dotY = -b[3] + room * 0.92 - dotSize
      word.push(
        ...mount(idea.els, x + (z[0] + z[2]) / 2 - dotSize / 2, dotY, dotSize)
      )
      top = Math.min(top, dotY)
      x += g.w + gap
    } else {
      word.push({
        tag: "path",
        d: g.d,
        fill: onAccent ? "glyph" : i === tintAt ? "accent" : "ink",
        transform: `translate(${x} 0)`,
      })
      x += g.w + gap
    }
  }
  const wordWidth = x - gap
  const wordHeight = bottom - top
  // A drawn mark is the logo's centre, so it is set larger than a symbol.
  const size = Math.max(base * 2.2, wordHeight * 1.05) * (drawn ? 1.45 : 1)
  const framed = (px: number, py: number, s: number): El[] =>
    frame === "none"
      ? mount(idea.els, px, py, s)
      : [
          frameShape(frame, px, py, s, "accent"),
          ...mount(
            idea.els,
            px + s * (frame === "diamond" ? 0.28 : 0.23),
            py + s * (frame === "diamond" ? 0.28 : 0.23),
            s * (frame === "diamond" ? 0.44 : 0.54),
            true
          ),
        ]
  const cy = (top + bottom) / 2
  let letters: El[] = []
  let box: [number, number, number, number] = [0, top, wordWidth, bottom]

  if (layout === "inline" || layout === "end") {
    const room = f.xHeight * 0.6
    const my = cy - size / 2
    if (layout === "inline") {
      letters = [
        ...framed(0, my, size),
        ...word.map((el) => shift(el, size + room)),
      ]
    } else {
      letters = [...word, ...framed(wordWidth + room, my, size)]
    }
    box = [
      0,
      Math.min(top, my),
      wordWidth + room + size,
      Math.max(bottom, my + size),
    ]
  } else if (layout === "stacked") {
    const s = Math.max(base * 3.4, wordHeight * 2)
    const room = base * 0.8
    const width = Math.max(wordWidth, s)
    const my = top - room - s
    letters = [
      ...framed((width - s) / 2, my, s),
      ...word.map((el) => shift(el, (width - wordWidth) / 2)),
    ]
    box = [0, my, width, bottom]
  } else if (layout === "badge") {
    const padY = base * 0.75
    const padX = base * 1.1
    const h = wordHeight + padY * 2
    const m = Math.min(wordHeight * 1.3, h * 0.82)
    const lead = m + base * 0.5
    const w = wordWidth + padX * 2 + lead
    const round = (seed >>> 5) % 2 ? h / 2 : h * 0.24
    const my = cy - m / 2
    letters = [
      {
        tag: "rect",
        x: 0,
        y: top - padY,
        width: w,
        height: h,
        rx: round,
        fill: "accent",
      },
      ...mount(idea.els, padX, my, m, true),
      ...word.map((el) => shift(el, padX + lead)),
    ]
    box = [0, top - padY, w, bottom + padY]
  } else {
    letters = [...word]
  }

  return {
    name: text,
    font,
    palette,
    symbol: symbolId,
    concept: symbolId ?? idea.id,
    mark: idea.els,
    letters,
    glyph,
    tile: frame === "none" ? "squircle" : frame,
    stacked: layout === "stacked",
    gap: tightest === Infinity ? 999 : tightest,
    crafted:
      layout === "plain" ? craft : layout === "letter" ? "letter" : "none",
    box,
  }
}

function shift(el: El, dx: number): El {
  if (el.tag === "rect") return { ...el, x: el.x + dx }
  if (el.tag === "circle") return { ...el, cx: el.cx + dx }
  return {
    ...el,
    transform: `translate(${dx} 0)${el.transform ? ` ${el.transform}` : ""}`,
  }
}

export type Composed = {
  viewBox: [number, number, number, number]
  els: El[]
  palette: Palette
}

export type Kind = "wide" | "reversed" | "compact" | "icon" | "favicon"

/** One drawing of the logo: the wide lockup, its reverse, or the app icon. */
export function compose(full: Logo, kind: Kind, aspect = 3): Composed {
  const mark =
    kind === "compact" && full.compact
      ? full.compact
      : aspect > 2 && full.flat
        ? { ...full.flat, flat: undefined }
        : full
  // A drawn mark's icon is the dark-mode logo: its background, its colours.
  const drawnIcon =
    mark.concept === "drawn" && (kind === "icon" || kind === "favicon")
  const base =
    kind === "reversed"
      ? reverse(mark.palette)
      : drawnIcon && luminance(mark.palette.bg) >= 0.25
        ? reverse(mark.palette)
        : mark.palette
  const palette = { ...base, glyph: onTile(base) }
  if (kind === "icon" || kind === "favicon") {
    const [gx0, gy0, gx1, gy1] = mark.glyph.box
    // A favicon is drawn bigger in its tile with heavier lines, so it holds
    // up at sixteen pixels.
    const small = kind === "favicon"
    const share =
      (mark.tile === "diamond" ? 0.44 : mark.tile === "hex" ? 0.54 : 0.5) *
      (small ? 1.28 : 1) *
      // A drawn mark is the whole icon, so it fills more of its tile.
      (mark.concept === "drawn" ? 1.3 : 1)
    const side = Math.max(gx1 - gx0, gy1 - gy0) / share
    const cx = (gx0 + gx1) / 2
    const cy = (gy0 + gy1) / 2
    // The symbol sits on a tile in the accent, in the clearest colour.
    const recolour = (el: El): El =>
      el.tag === "rect" || drawnIcon
        ? el
        : {
            ...el,
            // A cut-out in a drawn mark shows the tile through it.
            ...(el.fill && el.fill !== "none"
              ? { fill: el.fill === "bg" ? "accent" : "glyph" }
              : {}),
            ...(el.stroke ? { stroke: "glyph" } : {}),
          }
    return {
      viewBox: [cx - side / 2, cy - side / 2, side, side],
      els: [
        frameShape(
          mark.tile,
          cx - side / 2,
          cy - side / 2,
          side,
          drawnIcon ? "bg" : "accent"
        ),
        ...mark.glyph.els.map((el) => {
          const out = recolour(el)
          if (!small || out.tag === "rect" || !out.sw) return out
          const idea = mark.glyph.box[2] - mark.glyph.box[0] === 100
          return idea
            ? {
                ...out,
                sw: Math.max(out.sw * 1.2, (FAVICON_PIXELS * side) / 16),
              }
            : out
        }),
      ],
      palette,
    }
  }
  const [x0, y0, x1, y1] = mark.box
  const w = x1 - x0
  const h = y1 - y0
  const fill = 0.74
  const width = Math.max(w / fill, (h / fill) * aspect)
  const height = width / aspect
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  return {
    viewBox: [cx - width / 2, cy - height / 2, width, height],
    els: [
      {
        tag: "rect",
        x: cx - width / 2,
        y: cy - height / 2,
        width,
        height,
        rx: 0,
        fill: "bg",
      },
      ...mark.letters,
    ],
    palette,
  }
}

/** The thinnest line, in pixels, a 16-pixel favicon may keep. */
export const FAVICON_PIXELS = 1.5

const colour = (tone: Tone, p: Palette) =>
  tone === "ink"
    ? p.ink
    : tone === "accent"
      ? p.accent
      : tone === "glyph"
        ? (p.glyph ?? p.ink)
        : p.bg

const n = (value: number) => Math.round(value * 10) / 10

/** The drawing as an SVG file's text, for download. */
export function toSvg(drawing: Composed): string {
  const { viewBox, els, palette } = drawing
  const body = els
    .map((el) => {
      if (el.tag === "rect") {
        return `<rect x="${n(el.x)}" y="${n(el.y)}" width="${n(el.width)}" height="${n(el.height)}" rx="${n(el.rx)}" fill="${colour(el.fill, palette)}"/>`
      }
      const fill =
        el.fill === "none"
          ? "none"
          : el.fill
            ? colour(el.fill, palette)
            : "none"
      const stroke = el.stroke
        ? ` stroke="${colour(el.stroke, palette)}" stroke-width="${n(el.sw ?? 0)}"${el.tag === "path" ? ` stroke-linecap="${el.cap ?? "butt"}"${el.join ? ` stroke-linejoin="${el.join}"` : ""}` : ""}`
        : ""
      if (el.tag === "circle") {
        return `<circle cx="${n(el.cx)}" cy="${n(el.cy)}" r="${n(el.r)}" fill="${fill}"${stroke}${el.transform ? ` transform="${el.transform}"` : ""}/>`
      }
      const transform = el.transform
      return `<path d="${el.d}" fill="${fill}"${stroke}${transform ? ` transform="${transform}"` : ""}/>`
    })
    .join("")
  const [a, b, c, d] = viewBox
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(a)} ${n(b)} ${n(c)} ${n(d)}">${body}</svg>`
}

export { colour }
