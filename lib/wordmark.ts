/**
 * Wordmark logos. A name is set as real letter shapes (outlines taken from a
 * font, see scripts/build_glyphs.py) and one letter is rebuilt as a small
 * symbol: a person-shaped i, a record-like o, an open u. That symbol also
 * becomes the app icon. Everything is flat colour, and the result is plain SVG
 * data so it can be shown and downloaded as the same drawing.
 */

import raw from "@/lib/wordmark-glyphs.json"
import { conceptFor } from "@/lib/wordmark-concepts"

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

export type Tone = "ink" | "accent" | "bg"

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

export type Palette = { bg: string; ink: string; accent: string }

/** Brand violet with its light tint, deep violet, and champagne gold. */
export const PALETTES: Palette[] = [
  {
    bg: "oklch(0.24 0.08 293)",
    ink: "oklch(0.97 0.012 293)",
    accent: "oklch(0.83 0.13 85)",
  },
  {
    bg: "oklch(0.965 0.025 293)",
    ink: "oklch(0.27 0.11 293)",
    accent: "oklch(0.52 0.26 293)",
  },
  {
    bg: "oklch(0.955 0.05 90)",
    ink: "oklch(0.25 0.09 293)",
    accent: "oklch(0.49 0.27 293)",
  },
  {
    bg: "oklch(0.491 0.27 292.6)",
    ink: "oklch(0.99 0.008 293)",
    accent: "oklch(0.87 0.15 90)",
  },
  {
    bg: "oklch(0.22 0.02 293)",
    ink: "oklch(0.98 0.004 293)",
    accent: "oklch(0.72 0.17 293)",
  },
]

const lightness = (colour: string) =>
  Number(/oklch\(([\d.]+)/.exec(colour)?.[1])

/** The same logo the other way round: dark on white, or light on deep violet. */
function reverse(p: Palette): Palette {
  if (lightness(p.bg) < 0.6) {
    return {
      bg: "oklch(0.995 0.002 293)",
      ink: "oklch(0.2 0.03 293)",
      accent: lightness(p.accent) < 0.65 ? p.accent : "oklch(0.52 0.26 293)",
    }
  }
  return PALETTES[0]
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
    {
      id: "spark",
      extra: 0.2,
      draw: (f, l, x) => {
        const s = f.stem
        const cx = x + (f.bounds[l][0] + f.bounds[l][2]) / 2
        return {
          els: [
            capsule(cx, -f.xHeight, 0, s, "ink"),
            {
              tag: "circle",
              cx,
              cy: -(f.xHeight + s * 1.05),
              r: s * 0.62,
              fill: "accent",
            },
          ],
          box: [cx - s / 2, -(f.xHeight + s * 1.7), cx + s / 2, 0],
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
  l: [
    {
      id: "pill",
      extra: 0,
      draw: (f, l, x) => {
        const s = f.stem
        const cx = x + (f.bounds[l][0] + f.bounds[l][2]) / 2
        return {
          els: [capsule(cx, -f.ascender, 0, s, "accent")],
          box: [cx - s / 2, -f.ascender, cx + s / 2, 0],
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

for (const [letter, side] of [
  ["d", "right"],
  ["b", "left"],
  ["p", "left"],
  ["q", "right"],
] as const) {
  SYMBOLS[letter] = [
    {
      // A ring joined to a straight stem.
      id: "ring",
      extra: 0,
      draw: (f, l, x) => {
        const s = f.stem
        const [bx0, , bx1] = f.bounds[l]
        const stemX = side === "right" ? x + bx1 - s / 2 : x + bx0 + s / 2
        const { outer } = bowl(f)
        const rc = outer - s * 0.45
        const cx =
          side === "right" ? stemX + s / 2 - outer : stemX - s / 2 + outer
        const cy = -f.xHeight / 2
        const top = l === "d" || l === "b" ? -f.ascender : -f.xHeight
        const bottom = l === "p" || l === "q" ? -f.bounds[l][1] : 0
        return {
          els: [
            capsule(stemX, top, bottom, s, "ink"),
            {
              tag: "circle",
              cx,
              cy,
              r: rc,
              fill: "none",
              stroke: "accent",
              sw: s * 0.9,
            },
          ],
          box: [x + bx0, top, x + bx1, bottom],
        }
      },
    },
  ]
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
export function logo(name: string, variant = 0, about = ""): Logo {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const seed = hash(text)
  const step = Math.abs(variant)
  const font = KEYS[(seed + step * 3) % KEYS.length]
  const f = FONTS[font]
  const gap = TRACKING[font] * f.upem
  const palette = PALETTES[((seed >>> 4) + step) % PALETTES.length]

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
  const idea = conceptFor(text, about, seed, step)
  const lockup = !symbol || step % 2 === 1
  const letters: El[] = []
  const glyph: Placed = { els: idea.els, box: [0, 0, 100, 100] }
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
    concept: idea.id,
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
    // The symbol sits on a tile in the accent, in whichever of the two other
    // colours stands out more from it.
    const accent = lightness(palette.accent)
    const glyphOn =
      Math.abs(lightness(palette.bg) - accent) >
      Math.abs(lightness(palette.ink) - accent)
        ? "bg"
        : "ink"
    const recolour = (el: El): El =>
      el.tag === "rect"
        ? el
        : {
            ...el,
            ...(el.fill && el.fill !== "none" ? { fill: glyphOn } : {}),
            ...(el.stroke ? { stroke: glyphOn } : {}),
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

const colour = (tone: Tone, p: Palette) =>
  tone === "ink" ? p.ink : tone === "accent" ? p.accent : p.bg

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
