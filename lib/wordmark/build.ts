import type { Palette } from "@/lib/wordmark/colour"
import { arrange } from "@/lib/wordmark/arrange"
import { choose } from "@/lib/wordmark/choose"
import type { Craft, Design, Frame, Layout } from "@/lib/wordmark/design"
import { usable } from "@/lib/wordmark/design"
import type { El, Placed } from "@/lib/wordmark/drawing"
import { n } from "@/lib/wordmark/util"
import type { Touch } from "@/lib/wordmark/edits"
import type { FontKey } from "@/lib/wordmark/fonts"
import { setWord } from "@/lib/wordmark/set-word"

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
  /** Pixels painted on the icon. */
  touch?: Touch
  /** The design this logo was drawn from, in full, so an editor can start
   *  from exactly what is on the page. */
  settings: Design
  box: [number, number, number, number]
}

/** The logo for a name. Variant 0 is the first pick; each higher one changes
 *  the typeface, layout, letter case and colours. */
export function logo(name: string, variant = 0, given?: Design | null): Logo {
  const main = build(name, variant, given)
  main.touch = usable(given)?.touch
  if (main.stacked) main.flat = build(name, variant, given, "inline")
  if (main.stacked) {
    main.compact = main
  } else if (main.symbol) {
    // A rebuilt letter is the logo's symbol and its icon, so the compact
    // version stands that same letter over the name, not the name's
    // general symbol: one brand, one mark.
    const compact = build(name, variant, given, "stacked", boxed(main.glyph))
    main.compact = {
      ...compact,
      symbol: main.symbol,
      concept: main.concept,
      glyph: main.glyph,
    }
  } else {
    main.compact = build(name, variant, given, "stacked")
  }
  return main
}

/** A placed symbol moved into the 100-unit box every mark is drawn in,
 *  centred, keeping its proportions. */
function boxed({ els, box: [x0, y0, x1, y1] }: Placed): El[] {
  const side = Math.max(x1 - x0, y1 - y0)
  const k = 100 / side
  const dx = side / 2 - (x0 + x1) / 2
  const dy = side / 2 - (y0 + y1) / 2
  const move = `scale(${n(k * 1000) / 1000}) translate(${n(dx)} ${n(dy)})`
  return els.map((el): El => {
    // A rectangle carries no transform, so its corners move instead.
    if (el.tag === "rect") {
      return {
        ...el,
        x: n((el.x + dx) * k),
        y: n((el.y + dy) * k),
        width: n(el.width * k),
        height: n(el.height * k),
        rx: n(el.rx * k),
      }
    }
    return {
      ...el,
      transform: `${move}${el.transform ? ` ${el.transform}` : ""}`,
    }
  })
}

function build(
  name: string,
  variant: number,
  given?: Design | null,
  force?: Layout,
  /** Stands in for the name's symbol in the layout, in the 100-unit box. */
  mark?: El[]
): Logo & { stacked?: boolean } {
  const choice = choose(name, variant, given, force)
  const word = setWord(choice)
  const { letters, box } = arrange(
    mark ? { ...choice, idea: { ...choice.idea, els: mark } } : choice,
    word
  )
  const { design, drawn, idea, frame, layout, craft, font, palette } = choice

  return {
    name: choice.text,
    font,
    palette,
    symbol: word.symbolId,
    concept: word.symbolId ?? idea.id,
    mark: idea.els,
    letters,
    glyph: word.glyph,
    tile: frame === "none" ? "squircle" : frame,
    stacked: layout === "stacked",
    gap: word.tightest === Infinity ? 999 : word.tightest,
    crafted:
      layout === "plain" ? craft : layout === "letter" ? "letter" : "none",
    settings: {
      symbol: idea.id === "drawn" ? (design?.symbol ?? "spark") : idea.id,
      font,
      palette: choice.paletteAt,
      layout: drawn ? layout : choice.chosenLayout,
      case: choice.chosenCase,
      frame,
      craft,
      art: drawn ?? undefined,
      colors: design?.colors,
      shapes: design?.shapes,
    },
    box,
  }
}
