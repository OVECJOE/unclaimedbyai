import { conceptFor, drawConcept } from "@/lib/wordmark/concepts"
import { PALETTES } from "@/lib/wordmark/colour"
import {
  CRAFTS,
  FRAMES,
  artEls,
  usable,
  type Case,
  type Craft,
  type Design,
  type Frame,
  type Layout,
} from "@/lib/wordmark/design"
import { restyle } from "@/lib/wordmark/edits"
import { FONTS, FONT_KEYS, REBUILDABLE } from "@/lib/wordmark/fonts"
import { SYMBOLS } from "@/lib/wordmark/letter-symbols"
import { hash } from "@/lib/wordmark/util"

const WEIGHT_CASE: Case[] = ["lower", "lower", "lower", "upper", "title"]

/** Everything decided about a logo before any letter is drawn: the typeface,
 *  colours, symbol, layout, letter case, icon shape and the one crafted
 *  detail. A given design wins; otherwise the name's own number picks. */
export function choose(
  name: string,
  variant: number,
  given?: Design | null,
  force?: Layout
) {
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
  const paletteAt = design
    ? design.palette
    : ((seed >>> 4) + step) % PALETTES.length
  const palette = design
    ? (design.colors ?? PALETTES[design.palette])
    : PALETTES[paletteAt]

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
  const idea0 = drawn
    ? { id: "drawn", els: artEls(drawn) }
    : design
      ? { id: design.symbol, els: drawConcept(design.symbol, seed)! }
      : (() => {
          const found = conceptFor(text, seed, step)
          return { id: found.id, els: drawConcept(found.id, seed) ?? found.els }
        })()
  const idea = design?.shapes
    ? { ...idea0, els: restyle(idea0.els, design.shapes) }
    : idea0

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
  const chosenLayout = layout
  const chosenCase = letterCase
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

  return {
    text,
    seed,
    step,
    design,
    drawn,
    font,
    f,
    palette,
    paletteAt,
    at,
    symbol,
    idea,
    layout,
    letterCase,
    frame,
    craft: craft as Craft,
    chosenLayout,
    chosenCase,
  }
}

export type Choice = ReturnType<typeof choose>
export type { Frame }
