import type { El } from "@/lib/wordmark/drawing"
import { dot, line, ring, solid, stream } from "@/lib/wordmark/concepts/pen"

/**
 * Symbols with no fixed picture: each is built from the name's own seed, so
 * two names that choose the same id still get different marks. They suit a
 * name with no object to show.
 */
export const MADE: Record<string, (seed: number) => El[]> = {
  // Overlapping discs around a centre, three to six of them.
  orbitals: (seed) => {
    const pick = stream(seed)
    const n = 3 + pick(4)
    const turn = pick(360)
    return Array.from({ length: n }, (_, k) => {
      const a = ((turn + (360 / n) * k) * Math.PI) / 180
      return dot(
        50 + 21 * Math.cos(a),
        50 + 21 * Math.sin(a),
        26,
        k % 2 ? "accent" : "ink"
      )
    })
  },
  // A two by two of quarter shapes, like a tiled pattern.
  tiles: (seed) => {
    const pick = stream(seed)
    const els: El[] = []
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const x = 8 + col * 43
        const y = 8 + row * 43
        const tone = (pick(2) ? "accent" : "ink") as "ink" | "accent"
        const form = pick(4)
        const q = 41
        if (form === 0) els.push(dot(x + q / 2, y + q / 2, q / 2, tone))
        else if (form === 1) {
          // quarter disc, corner chosen at random
          const c = pick(4)
          const cx = c % 2 ? x + q : x
          const cy = c > 1 ? y + q : y
          const sx = c % 2 ? -1 : 1
          const sy = c > 1 ? -1 : 1
          els.push(
            solid(
              `M${cx} ${cy}L${cx + sx * q} ${cy}A${q} ${q} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * q}Z`,
              tone
            )
          )
        } else if (form === 2)
          els.push(solid(`M${x} ${y}h${q}v${q}h-${q}Z`, tone))
        else
          els.push(
            solid(
              `M${x + q / 2} ${y}L${x + q} ${y + q / 2}L${x + q / 2} ${y + q}L${x} ${y + q / 2}Z`,
              tone
            )
          )
      }
    }
    return els
  },
  // Rounded bars of uneven height, like a signal or a skyline.
  bars: (seed) => {
    const pick = stream(seed)
    const n = 3 + pick(3)
    const w = 100 / (n * 2 - 1) - 1
    return Array.from({ length: n }, (_, k) => {
      const h = 34 + pick(56)
      const x = k * w * 2 + w / 2
      return line(
        `M${x + 2} ${92 - h}L${x + 2} 92`,
        k === n - 1 ? "accent" : "ink",
        w * 1.1
      )
    })
  },
  // A disc with one wedge taken out, turned a different way for each name.
  wedge: (seed) => {
    const pick = stream(seed)
    const turn = pick(4) * 90 + 45
    return [
      {
        ...solid("M50 50L50 6A44 44 0 1 1 6 50Z", "ink"),
        transform: `rotate(${turn - 45} 50 50)`,
      },
      {
        ...solid("M50 50L50 6A44 44 0 0 0 6 50Z", "accent"),
        transform: `rotate(${turn - 45} 50 50) translate(-5 -5)`,
      },
    ]
  },
  // A grid of dots where a few swell, like a pixel or a network.
  grid: (seed) => {
    const pick = stream(seed)
    const els: El[] = []
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const big = pick(5) === 0
        els.push(
          dot(
            20 + col * 30,
            20 + row * 30,
            big ? 13 : 7,
            big ? "accent" : "ink"
          )
        )
      }
    }
    return els
  },
  // Concentric rings, two or three, some thick and some thin.
  rings: (seed) => {
    const pick = stream(seed)
    const n = 2 + pick(2)
    return Array.from({ length: n }, (_, k) =>
      ring(
        50,
        50,
        42 - k * (n === 2 ? 20 : 14),
        k === n - 1 ? "accent" : "ink",
        6 + pick(9)
      )
    )
  },
  // Two overlapping squares, turned, like a fold or a facet.
  facets: (seed) => {
    const pick = stream(seed)
    const a = 15 + pick(30)
    return [
      {
        ...solid("M22 22h42v42h-42Z", "ink"),
        transform: `rotate(${a} 43 43)`,
      },
      {
        ...solid("M38 38h42v42h-42Z", "accent"),
        transform: `rotate(${-a} 59 59)`,
      },
    ]
  },
}
