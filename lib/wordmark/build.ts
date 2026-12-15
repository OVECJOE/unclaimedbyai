import type { Palette } from "@/lib/wordmark/colour"
import { arrange } from "@/lib/wordmark/arrange"
import { choose } from "@/lib/wordmark/choose"
import type { Craft, Design, Frame, Layout } from "@/lib/wordmark/design"
import { usable } from "@/lib/wordmark/design"
import type { El, Placed } from "@/lib/wordmark/drawing"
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
  main.compact = main.stacked ? main : build(name, variant, given, "stacked")
  return main
}

function build(
  name: string,
  variant: number,
  given?: Design | null,
  force?: Layout
): Logo & { stacked?: boolean } {
  const choice = choose(name, variant, given, force)
  const word = setWord(choice)
  const { letters, box } = arrange(choice, word)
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
