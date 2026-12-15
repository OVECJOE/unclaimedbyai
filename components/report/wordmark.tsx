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

/** A name as a logo: the wide lockup, its reverse, or the app icon. */
export default function Wordmark({
  name,
  variant = 0,
  kind = "wide",
  design,
  aspect,
  className,
  fixed = false,
}: {
  name: string
  /** Only for brand sheets shared before looks were removed. */
  variant?: number
  /** Show exactly this design, not the visitor's own edits of the name. */
  fixed?: boolean
  kind?: Kind
  /** How a model designed this name's logo, when it has been. */
  design?: Design | null
  /** Width over height of the tile; the logo is centred in it. */
  aspect?: number
  className?: string
}) {
  const edited = useEdit(name)
  return (
    <Drawing
      drawing={compose(
        logo(name, variant, fixed ? design : (edited ?? design)),
        kind,
        aspect
      )}
      label={`${name} as a logo`}
      className={className}
    />
  )
}
