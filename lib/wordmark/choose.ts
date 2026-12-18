import { PALETTES } from "@/lib/wordmark/colour"
import { artEls, type Design, type Layout } from "@/lib/wordmark/design"
import { restyle } from "@/lib/wordmark/edits"
import { FONTS } from "@/lib/wordmark/fonts"

/** Everything decided about a logo before any letter is drawn, all of it
 *  from the design: the typeface, colours, the drawn mark (with any shapes
 *  the person changed), the layout and the letter case. */
export function choose(name: string, design: Design, force?: Layout) {
  const text = name.toLowerCase().replace(/[^a-z]/g, "")
  const font = design.font
  const f = FONTS[font]
  const palette = design.colors ?? PALETTES[design.palette]
  const els = artEls(design.art)
  const mark = design.shapes ? restyle(els, design.shapes) : els
  let letterCase = design.case ?? "lower"
  if (font === "pacifico" && letterCase === "upper") letterCase = "title"
  return {
    text,
    design,
    font,
    f,
    palette,
    mark,
    layout: force ?? design.layout ?? "inline",
    letterCase,
  }
}

export type Choice = ReturnType<typeof choose>
