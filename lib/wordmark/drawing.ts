import type { Tone } from "@/lib/wordmark/colour"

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
      /** A colour of its own, for a shape someone recoloured. */
      color?: string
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
      color?: string
    }
  | {
      tag: "rect"
      x: number
      y: number
      width: number
      height: number
      rx: number
      fill: Tone
      /** A colour of its own, for a pixel someone painted. */
      color?: string
    }

export type Placed = {
  els: El[]
  /** Left, top, right and bottom of the drawing, in font units. */
  box: [number, number, number, number]
}
