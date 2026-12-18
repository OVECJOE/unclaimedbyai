import type { Palette } from "@/lib/wordmark/colour"
import { arrange } from "@/lib/wordmark/arrange"
import { choose } from "@/lib/wordmark/choose"
import {
  usable,
  type Art,
  type Design,
  type Layout,
} from "@/lib/wordmark/design"
import type { El } from "@/lib/wordmark/drawing"
import type { Touch } from "@/lib/wordmark/edits"
import type { FontKey } from "@/lib/wordmark/fonts"
import { setWord } from "@/lib/wordmark/set-word"

export type Logo = {
  name: string
  font: FontKey
  palette: Palette
  /** The drawn mark, in a 100 by 100 box. It is also the icon. */
  mark: El[]
  letters: El[]
  /** The same logo laid out in one line, for wide small spaces. */
  flat?: Logo
  /** The compact version: the mark over the name, for square spaces. */
  compact?: Logo
  /** Pixels painted on the icon. */
  touch?: Touch
  /** The design this logo was drawn from, in full, so an editor can start
   *  from exactly what is on the page. */
  settings: Design
  box: [number, number, number, number]
}

/** The logo for a name, or null when its design has no drawn mark: a name
 *  without one has no logo yet, and nothing is drawn in its place. */
export function logo(
  name: string,
  given: (Partial<Design> & { art?: Art | null }) | null | undefined
): Logo | null {
  const design = usable(given)
  if (!design) return null
  const main = build(name, design)
  main.touch = design.touch
  if (design.layout === "stacked") {
    main.flat = build(name, design, "inline")
    main.compact = main
  } else {
    main.compact = build(name, design, "stacked")
  }
  return main
}

function build(name: string, design: Design, force?: Layout): Logo {
  const choice = choose(name, design, force)
  const { letters, box } = arrange(choice, setWord(choice))
  return {
    name: choice.text,
    font: choice.font,
    palette: choice.palette,
    mark: choice.mark,
    letters,
    settings: design,
    box,
  }
}
