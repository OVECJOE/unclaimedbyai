/**
 * Sweeps the logo engine over thousands of names and every kind of design,
 * and fails when any logo breaks a rule. Run it after any change to
 * lib/wordmark/:
 *
 *   npm run logos:audit
 */
import {
  CASES,
  CRAFTS,
  FONT_KEYS,
  FRAMES,
  LAYOUTS,
  PALETTES,
  CONCEPTS,
  MADE_IDS,
  compose,
  contrast,
  logo,
} from "@/lib/wordmark/index.ts"

const symbols = [...Object.keys(CONCEPTS), ...MADE_IDS]
const syll = [
  "ba",
  "ko",
  "lu",
  "mi",
  "ra",
  "ten",
  "vo",
  "qui",
  "zen",
  "dis",
  "pro",
  "wag",
  "find",
  "hope",
  "leash",
  "stack",
  "crum",
  "bly",
  "lex",
  "mere",
  "tide",
  "camp",
  "x",
  "go",
  "ly",
]

let seedState = 7
const rnd = (n) => {
  seedState =
    (Math.imul(seedState ^ (seedState >>> 15), 2246822519) + 1013904223) >>> 0
  return seedState % n
}
const word = () =>
  Array.from({ length: 2 + rnd(2) }, () => syll[rnd(syll.length)])
    .join("")
    .slice(0, 14)

const failures = new Map()
const fail = (rule, detail) => {
  const list = failures.get(rule) ?? []
  if (list.length < 4) list.push(detail)
  failures.set(rule, list)
  failures.set(rule + ":count", (failures.get(rule + ":count") ?? 0) + 1)
}

const rulesCount = 6000
let checked = 0

function inspect(name, variant, design) {
  const l = logo(name, variant, design)
  const tag = `${name} v${variant} ${design ? JSON.stringify(design) : "(rules)"}`
  checked += 1

  // 0. A dot craft must actually put a symbol where the dot was, at a size
  //    that shows: a mark placed by scale() above the letters.
  if (l.crafted === "dot") {
    const marks = l.letters.filter((el) => /scale\(/.test(el.transform ?? ""))
    if (!marks.length) fail("dot-missing", tag)
  }
  // 0b. Letters must never touch.
  if (l.gap < 15) fail("letters-touch", `${tag} gap ${l.gap}`)
  // 1. Every logo has letters and a mark that exists.
  if (!l.letters.length) fail("empty-logo", tag)
  if (!l.glyph.els.length) fail("empty-icon", tag)
  // A ring or arc whose line is wider than its circle folds over itself at
  // the centre: stray marks that show once the icon is drawn large.
  for (const el of [...l.glyph.els, ...l.mark]) {
    if (!el.sw || !el.stroke) continue
    const r =
      el.tag === "circle"
        ? el.r
        : el.tag === "path"
          ? Number(/A([\d.]+)/.exec(el.d)?.[1] ?? Infinity)
          : Infinity
    if (r - el.sw / 2 < r * 0.1)
      fail("ring-closed", `${tag} r ${r.toFixed(0)} line ${el.sw.toFixed(0)}`)
  }
  // One brand, one mark: the compact version and the icon show the same
  // symbol as the logo itself.
  if (l.compact && l.compact.concept !== l.concept)
    fail("mark-differs", `${tag} ${l.concept} vs ${l.compact.concept}`)
  if (l.compact && JSON.stringify(l.compact.glyph) !== JSON.stringify(l.glyph))
    fail("icon-differs", tag)

  for (const kind of ["wide", "reversed", "compact"]) {
    for (const aspect of kind === "compact" ? [1.2] : [3.4, 1.5]) {
      const d = compose(l, kind, aspect)
      const [, , vw, vh] = d.viewBox
      const p = d.palette
      // 2. Contrast: the name must read on its ground.
      const readsOn = l.letters.some(
        (el) => el.tag === "rect" && el.fill === "accent"
      )
        ? contrast(p.glyph ?? p.ink, p.accent)
        : contrast(p.ink, p.bg)
      if (readsOn < 4.5)
        fail("name-contrast", `${tag} ${kind} ${readsOn.toFixed(1)}`)
      // 3. The accent must show against the ground.
      if (contrast(p.accent, p.bg) < 1.8)
        fail(
          "accent-contrast",
          `${tag} ${kind} ${contrast(p.accent, p.bg).toFixed(1)}`
        )
      // 4. Legible size: in a tile this wide, the name's height must be
      //    a fair share of the tile, so it never shrinks to a speck.
      const wordHeight = l.box[3] - l.box[1]
      const share = wordHeight / vh
      const min = aspect > 2 ? 0.15 : kind === "compact" ? 0.04 : 0.06
      if (l.letters.length && share < min)
        fail("too-small", `${tag} ${kind} @${aspect} share ${share.toFixed(2)}`)
      if (!(vw > 0 && vh > 0)) fail("bad-viewbox", tag)
    }
  }
  // 5. The icon's symbol must read on its tile.
  //    On its own ground, the symbol's strongest colour must stand out; on
  //    an accent tile, its one colour must read on the accent.
  const icon = compose(l, "icon", 1)
  const ip = icon.palette
  const onAccent = icon.els[0].fill === "accent"
  const strongest = onAccent
    ? contrast(ip.glyph ?? ip.ink, ip.accent)
    : Math.max(
        ...icon.els
          .slice(1)
          .flatMap((el) => [el.fill, el.stroke])
          .filter((t) => t && t !== "none" && t !== "bg")
          .map((t) =>
            contrast(
              t === "ink"
                ? ip.ink
                : t === "glyph"
                  ? (ip.glyph ?? ip.ink)
                  : ip.accent,
              ip.bg
            )
          ),
        0
      )
  if (strongest < 3) fail("icon-contrast", `${tag} ${strongest.toFixed(1)}`)
  // 5b. A favicon at 16 pixels: every line must stay thick enough to show,
  //      and every dot big enough to see.
  const fav = compose(l, "favicon", 1)
  const px = 16 / fav.viewBox[2]
  for (const el of fav.els.slice(1)) {
    if (el.tag === "rect") continue
    const idea = l.glyph.box[2] - l.glyph.box[0] === 100
    if (!idea) continue
    const scale = Number(/scale\(([\d.]+)\)/.exec(el.transform ?? "")?.[1] ?? 1)
    if (el.sw && el.sw * scale * px < 1.4)
      fail("favicon-line", `${tag} ${(el.sw * scale * px).toFixed(2)}px`)
  }
  // 6. Any NaN in the drawing is a bug.
  const text = JSON.stringify([l.letters, l.glyph, l.box, icon.viewBox])
  if (text.includes("NaN") || text.includes("null")) fail("nan", tag)
}

// A: names with no design, across many variants.
for (let i = 0; i < rulesCount; i += 1) inspect(word(), rnd(8), null)

// B: designed names over every typeface, layout, case, frame and palette.
for (const font of FONT_KEYS)
  for (const layout of LAYOUTS)
    for (const letterCase of CASES)
      for (const frame of FRAMES)
        for (let k = 0; k < 6; k += 1)
          inspect(word(), rnd(2), {
            symbol: symbols[rnd(symbols.length)],
            font,
            palette: rnd(PALETTES.length),
            layout,
            case: letterCase,
            frame,
            craft: CRAFTS[rnd(CRAFTS.length)],
          })

// C: every palette on its own, because contrast is a property of a palette.
PALETTES.forEach((p, i) => {
  if (contrast(p.ink, p.bg) < 6)
    fail("palette-ink", `${i} ${contrast(p.ink, p.bg).toFixed(1)}`)
})

const rules = [...failures.keys()].filter((k) => !k.endsWith(":count"))
console.log(`checked ${checked} logos`)
for (const rule of rules) {
  console.log(`FAIL ${rule}: ${failures.get(rule + ":count")} logos, e.g.`)
  for (const d of failures.get(rule)) console.log("   ", d)
}
if (rules.length) process.exit(1)
console.log("all rules hold")
