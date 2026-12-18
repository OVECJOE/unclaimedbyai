"use client"

import { useEdit } from "@/lib/logo-edit"
import { cn } from "@/lib/utils"
import {
  colour,
  compose,
  logo,
  type Composed,
  type Design,
  type El,
  type Kind,
} from "@/lib/wordmark"

export function part(el: El, drawing: Composed, index: number) {
  const { palette } = drawing
  if (el.tag === "rect") {
    return (
      <rect
        key={index}
        x={el.x}
        y={el.y}
        width={el.width}
        height={el.height}
        rx={el.rx}
        fill={el.color ?? colour(el.fill, palette)}
      />
    )
  }
  const fill =
    !el.fill || el.fill === "none"
      ? "none"
      : (el.color ?? colour(el.fill, palette))
  const stroke = el.stroke
    ? (el.color ?? colour(el.stroke, palette))
    : undefined
  if (el.tag === "circle") {
    return (
      <circle
        key={index}
        cx={el.cx}
        cy={el.cy}
        r={el.r}
        fill={fill}
        stroke={stroke}
        strokeWidth={el.sw}
        transform={el.transform}
      />
    )
  }
  return (
    <path
      key={index}
      d={el.d}
      fill={fill}
      stroke={stroke}
      strokeWidth={el.sw}
      strokeLinecap={el.cap}
      strokeLinejoin={el.join}
      transform={el.transform}
    />
  )
}

/** A logo drawing, scaled to its box. */
export function Drawing({
  drawing,
  label,
  className,
}: {
  drawing: Composed
  label: string
  className?: string
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={drawing.viewBox.join(" ")}
      className={cn("block w-full", className)}
    >
      {drawing.els.map((el, index) => part(el, drawing, index))}
    </svg>
  )
}

/** What a page shows: the visitor's own edit of the look, if any, always
 *  on the mark the server drew. */
export function shownDesign(
  design: Design | null | undefined,
  edited: Design | null | undefined
): Design | null {
  if (!design?.art) return null
  return edited ? { ...edited, art: design.art } : design
}

/** A name as a logo: the wide lockup, its reverse, the compact version or
 *  the app icon. A name whose mark has not been drawn shows a plain box
 *  that says so, never a stand-in. */
export default function Wordmark({
  name,
  kind = "wide",
  design,
  aspect,
  className,
  fixed = false,
  drawing = false,
}: {
  name: string
  /** Show exactly this design, not the visitor's own edits of the name. */
  fixed?: boolean
  kind?: Kind
  /** The name's logo design, with the mark the image model drew. */
  design?: Design | null
  /** Width over height of the tile; the logo is centred in it. */
  aspect?: number
  className?: string
  /** The mark is being drawn right now. */
  drawing?: boolean
}) {
  const edited = useEdit(name)
  const full = logo(name, fixed ? design : shownDesign(design, edited))
  if (!full) {
    const ratio = kind === "icon" || kind === "favicon" ? 1 : (aspect ?? 3)
    const small = kind === "favicon" || (kind === "icon" && !aspect)
    return (
      <div
        role="img"
        aria-label={
          drawing
            ? `The ${name} logo is being drawn`
            : `${name} has no logo yet`
        }
        style={{ aspectRatio: ratio }}
        className={cn(
          "flex w-full items-center justify-center bg-muted p-2 text-center text-xs text-muted-foreground",
          drawing && "animate-pulse",
          className
        )}
      >
        {small ? null : drawing ? "Drawing the logo" : "No logo yet"}
      </div>
    )
  }
  return (
    <Drawing
      drawing={compose(full, kind, aspect)}
      label={`${name} as a logo`}
      className={className}
    />
  )
}
