import type { Tone } from "@/lib/wordmark/colour"
import type { El, Placed } from "@/lib/wordmark/drawing"
import type { FontData } from "@/lib/wordmark/fonts"

export type Symbol = {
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

/** The line width for a ring that fills a bowl of this radius: the
 *  wanted width, but never so wide that the hole in the middle closes. The
 *  hole keeps at least 40% of the bowl. */
function ringWidth(wanted: number, outer: number): number {
  return Math.min(wanted, outer * 0.6)
}

/** One letter of the name rebuilt as a symbol. */
export const SYMBOLS: Record<string, Symbol[]> = {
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
        // A heavy face's stem can be wider than the bowl allows: the ring
        // is capped so its hole stays open and the dot fits inside it.
        const sw = ringWidth(f.stem * 0.8, outer)
        const rc = outer - sw / 2
        const dot = Math.min(f.stem * 0.42, (outer - sw) * 0.6)
        return {
          els: [
            {
              tag: "circle",
              cx: x + cx,
              cy,
              r: rc,
              fill: "none",
              stroke: "ink",
              sw,
            },
            { tag: "circle", cx: x + cx, cy, r: dot, fill: "accent" },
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
        // Capped like the record's ring: past this the line is wider than
        // its own circle and folds over itself at the centre.
        const sw = ringWidth(s * 0.9, outer)
        const rc = outer - sw / 2
        const lift = s * 0.35
        const X = x + cx
        return {
          els: [
            {
              tag: "path",
              d: `M${X} ${cy - rc}A${rc} ${rc} 0 0 0 ${X} ${cy + rc}`,
              stroke: "ink",
              sw,
              cap: "butt",
              fill: "none",
            },
            {
              tag: "path",
              d: `M${X} ${cy - rc - lift}A${rc} ${rc} 0 0 1 ${X} ${cy + rc - lift}`,
              stroke: "accent",
              sw,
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
        const sw = ringWidth(s * 0.9, outer)
        const rc = outer - sw / 2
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
              sw,
              cap: "round",
              fill: "none",
            },
            {
              tag: "circle",
              cx: X + rc * 0.1,
              cy,
              r: Math.min(s * 0.42, (outer - sw) * 0.6),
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
  const [bx0, , bx1] = f.bounds[l]
  // The stem, unless the letter is too narrow for it: then the curve would
  // be wider than its own circle and fold shut. At 40% of the letter the
  // counter between the two stems stays open.
  const s = Math.min(f.stem, (bx1 - bx0) * 0.4)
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
