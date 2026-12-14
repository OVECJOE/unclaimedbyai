/**
 * Wordmark logos. A name is set as real letter shapes (outlines taken from a
 * font, see scripts/build_glyphs.py) and one letter is rebuilt as a small
 * symbol: a person-shaped i, a record-like o, an open u. That symbol also
 * becomes the app icon. Everything is flat colour, and the result is plain SVG
 * data so it can be shown and downloaded as the same drawing.
 */

import raw from "@/lib/wordmark-glyphs.json"
import { conceptFor, drawConcept } from "@/lib/wordmark-concepts"

export type FontKey =
  | "outfit"
  | "sora"
  | "figtree"
  | "manrope"
  | "bricolage"
  | "spaceGrotesk"
  | "unbounded"

type FontData = {
  upem: number
  xHeight: number
  ascender: number
  descender: number
  stem: number
  oBounds: number[]
  bounds: Record<string, number[]>
  glyphs: Record<string, { d: string; w: number }>
}

const FONTS = raw as unknown as Record<FontKey, FontData>
const KEYS = Object.keys(FONTS) as FontKey[]

/** em of letter-spacing: tight, so the name reads as one shape. */
const TRACKING: Record<FontKey, number> = {
  outfit: -0.02,
  sora: -0.025,
  figtree: -0.025,
  manrope: -0.025,
  bricolage: -0.03,
  spaceGrotesk: -0.03,
  unbounded: -0.02,
}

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
  { bg: "#FFF1E0", ink: "#2B1B14", accent: "#E8542F" }, // cream and coral
  { bg: "#0F2E24", ink: "#F1F7EC", accent: "#B6E04F" }, // forest and lime
  { bg: "#E6F2FF", ink: "#0B2250", accent: "#1769E0" }, // sky and navy
  { bg: "#FFE8EF", ink: "#3A0F26", accent: "#D81F6B" }, // blush and berry
  { bg: "#1D2024", ink: "#F4F6F7", accent: "#3DDBA0" }, // charcoal and mint
  { bg: "#FFD83B", ink: "#16130A", accent: "#D8361A" }, // sun yellow and red
  { bg: "#0E6B6B", ink: "#F5FFFD", accent: "#FFD36B" }, // teal and gold
  { bg: "#F3F7EE", ink: "#17341F", accent: "#2E9E4F" }, // paper and green
  { bg: "#10223F", ink: "#F4F7FC", accent: "#FF8A3D" }, // navy and orange
  { bg: "#FFE3D6", ink: "#3B1245", accent: "#B8349E" }, // peach and plum
  { bg: "#FAFAF7", ink: "#15151A", accent: "#E5262B" }, // paper and red
  { bg: "#0B4F6C", ink: "#FDF6E3", accent: "#F4B942" }, // ocean and sand
  { bg: "#F2F4F7", ink: "#1C2430", accent: "#0E9AA7" }, // graphite and teal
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

/** How a model designed a name's logo, from the menu the web app can draw. */
export type Design = {
  symbol: string
  font: string
  palette: number
}

/** A design read from the server, or null when it is missing or is not
 *  something we can draw. */
function usable(design: Design | null | undefined): Design | null {
  if (!design) return null
  const ok =
    design.font in FONTS &&
    drawConcept(design.symbol) !== null &&
    Number.isInteger(design.palette) &&
    design.palette >= 0 &&
    design.palette < PALETTES.length
  return ok ? design : null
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

const ASCENDERS = "bdfhklt"
const DESCENDERS = "gjpqy"

/** The logo for a name. Variant 0 is the first pick; each higher one changes
 *  the typeface, the letter that becomes the symbol, and the colours. */
export function logo(name: string, variant = 0, given?: Design | null): Logo {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const seed = hash(text)
  const step = Math.abs(variant)
  // A designed name opens with its design, and its next look flips between
  // the two looks. After that, every look comes from the rules.
  const design = step < 2 ? usable(given) : null
  const font = design
    ? (design.font as FontKey)
    : KEYS[(seed + step * 3) % KEYS.length]
  const f = FONTS[font]
  const gap = TRACKING[font] * f.upem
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

  // The icon's idea. A look either rebuilds one letter as a symbol, or sets
  // the same idea as a mark before a plain word.
  const idea = design
    ? { id: design.symbol, els: drawConcept(design.symbol)! }
    : conceptFor(text, seed, step)
  // A designed name opens as its symbol before the word; its next look
  // rebuilds a letter of the word instead.
  const asMark = design ? step === 0 : step % 2 === 1
  const lockup = !symbol || asMark
  const letters: El[] = []
  let glyph: Placed = { els: idea.els, box: [0, 0, 100, 100] }
  let x = 0
  let top = -f.xHeight
  let bottom = 0
  if (lockup) {
    const height = f.xHeight * 2.2
    const scale = height / 100
    const y0 = -f.xHeight / 2 - height / 2
    for (const el of idea.els) {
      if (el.tag === "rect") continue
      letters.push({ ...el, transform: `translate(0 ${y0}) scale(${scale})` })
    }
    top = Math.min(top, y0)
    bottom = Math.max(bottom, y0 + height)
    x = height + f.xHeight * 0.55
  }
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i]
    const g = f.glyphs[c]
    const b = f.bounds[c]
    if (ASCENDERS.includes(c)) top = Math.min(top, -b[3])
    if (DESCENDERS.includes(c)) bottom = Math.max(bottom, -b[1])
    if (i === at && symbol && !lockup) {
      const placed = symbol.draw(f, c, x)
      letters.push(...placed.els)
      // The icon is this same symbol, on its own.
      glyph = placed
      top = Math.min(top, placed.box[1])
      bottom = Math.max(bottom, placed.box[3])
      x += g.w + symbol.extra * f.stem + gap
    } else {
      letters.push({
        tag: "path",
        d: g.d,
        fill: "ink",
        transform: `translate(${x} 0)`,
      })
      x += g.w + gap
    }
  }
  x -= gap
  return {
    name: text,
    font,
    palette,
    symbol: lockup ? null : (symbol?.id ?? null),
    concept: lockup ? idea.id : (symbol?.id ?? idea.id),
    mark: idea.els,
    letters,
    glyph,
    box: [0, top, x, bottom],
  }
}

export type Composed = {
  viewBox: [number, number, number, number]
  els: El[]
  palette: Palette
}

export type Kind = "wide" | "reversed" | "icon"

/** One drawing of the logo: the wide lockup, its reverse, or the app icon. */
export function compose(mark: Logo, kind: Kind, aspect = 3): Composed {
  const palette = kind === "reversed" ? reverse(mark.palette) : mark.palette
  if (kind === "icon") {
    const [gx0, gy0, gx1, gy1] = mark.glyph.box
    const side = Math.max(gx1 - gx0, gy1 - gy0) / 0.5
    const cx = (gx0 + gx1) / 2
    const cy = (gy0 + gy1) / 2
    // The symbol sits on a tile in the accent, in the clearest colour.
    const glyphColour = onTile(palette)
    const recolour = (el: El): El =>
      el.tag === "rect"
        ? el
        : {
            ...el,
            ...(el.fill && el.fill !== "none" ? { fill: "glyph" } : {}),
            ...(el.stroke ? { stroke: "glyph" } : {}),
          }
    return {
      viewBox: [cx - side / 2, cy - side / 2, side, side],
      els: [
        {
          tag: "rect",
          x: cx - side / 2,
          y: cy - side / 2,
          width: side,
          height: side,
          rx: side * 0.23,
          fill: "accent",
        },
        ...mark.glyph.els.map(recolour),
      ],
      palette: { ...palette, glyph: glyphColour },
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
