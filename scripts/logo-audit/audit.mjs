/**
 * Sweeps the logo engine over many names, every typeface, layout, case and
 * palette, on real drawn marks, and fails when any logo breaks a rule. Run
 * it after any change to lib/wordmark/:
 *
 *   npm run logos:audit
 */
import samples from "@/lib/sample-brands.json" with { type: "json" }
import {
  CASES,
  FONT_KEYS,
  LAYOUTS,
  PALETTES,
  compose,
  contrast,
  logo,
} from "@/lib/wordmark/index.ts"

// Marks the image model drew, kept in the repo.
const arts = samples.map((one) => one.art)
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

let checked = 0

function inspect(name, design) {
  const l = logo(name, design)
  const tag = `${name} ${JSON.stringify({ ...design, art: undefined })}`
  checked += 1
  // 0. A design with a drawn mark always makes a logo.
  if (!l) return fail("no-logo", tag)
  // 1. Every logo has letters and a mark.
  if (!l.letters.length) fail("empty-logo", tag)
  if (!l.mark.length) fail("empty-mark", tag)
  // One brand, one mark: the compact version shows the logo's own mark.
  if (l.compact && JSON.stringify(l.compact.mark) !== JSON.stringify(l.mark))
    fail("mark-differs", tag)

  for (const kind of ["wide", "reversed", "compact"]) {
    for (const aspect of kind === "compact" ? [1.2] : [3.4, 1.5]) {
      const d = compose(l, kind, aspect)
      const [, , vw, vh] = d.viewBox
      const p = d.palette
      // 2. Contrast: the name must read on its ground.
      if (contrast(p.ink, p.bg) < 4.5)
        fail(
          "name-contrast",
          `${tag} ${kind} ${contrast(p.ink, p.bg).toFixed(1)}`
        )
      // 3. The accent must show against the ground.
      if (contrast(p.accent, p.bg) < 1.8)
        fail(
          "accent-contrast",
          `${tag} ${kind} ${contrast(p.accent, p.bg).toFixed(1)}`
        )
      // 4. Legible size: in a tile this wide, the logo's height must be a
      //    fair share of the tile, so it never shrinks to a speck.
      const share = (l.box[3] - l.box[1]) / vh
      const min = aspect > 2 ? 0.15 : kind === "compact" ? 0.04 : 0.06
      if (share < min)
        fail("too-small", `${tag} ${kind} @${aspect} share ${share.toFixed(2)}`)
      if (!(vw > 0 && vh > 0)) fail("bad-viewbox", tag)
    }
  }
  // 5. The icon and favicon are the mark on a tile of the logo's ground.
  for (const kind of ["icon", "favicon"]) {
    const icon = compose(l, kind, 1)
    if (icon.els.length < 2) fail(`${kind}-empty`, tag)
    if (contrast(icon.palette.ink, icon.palette.bg) < 3)
      fail(
        `${kind}-contrast`,
        `${tag} ${contrast(icon.palette.ink, icon.palette.bg).toFixed(1)}`
      )
  }
  // 6. Any NaN in the drawing is a bug.
  const text = JSON.stringify([l.letters, l.mark, l.box])
  if (text.includes("NaN") || text.includes("null")) fail("nan", tag)
}

// Every typeface, layout, case and palette, on each drawn mark.
for (const art of arts)
  for (const font of FONT_KEYS)
    for (const layout of LAYOUTS)
      for (const letterCase of CASES)
        for (let palette = 0; palette < PALETTES.length; palette += 1)
          inspect(word(), { art, font, palette, layout, case: letterCase })

// A design with no drawn mark is no logo.
if (logo("nomark", { font: "outfit", palette: 0 }) !== null)
  fail("logo-without-mark", "a design with no art made a logo")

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
