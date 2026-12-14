"use client"

import { useSyncExternalStore } from "react"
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

const EVENT = "wordmark-variant"
const key = (name: string) => `wordmark:${name.toLowerCase()}`

function subscribe(listen: () => void) {
  window.addEventListener(EVENT, listen)
  window.addEventListener("storage", listen)
  return () => {
    window.removeEventListener(EVENT, listen)
    window.removeEventListener("storage", listen)
  }
}

/** The style the person last chose for a name, shared by the list and the
 *  report so both always show the same logo. */
export function useVariant(name: string): [number, () => void] {
  const stored = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key(name)) ?? "0",
    () => "0"
  )
  const next = () => {
    window.localStorage.setItem(key(name), String(Number(stored) + 1))
    window.dispatchEvent(new Event(EVENT))
  }
  return [Number(stored) || 0, next]
}

function part(el: El, drawing: Composed, index: number) {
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
        fill={colour(el.fill, palette)}
      />
    )
  }
  const fill =
    !el.fill || el.fill === "none" ? "none" : colour(el.fill, palette)
  const stroke = el.stroke ? colour(el.stroke, palette) : undefined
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
  variant,
  kind = "wide",
  design,
  aspect,
  className,
}: {
  name: string
  variant: number
  kind?: Kind
  /** How a model designed this name's logo, when it has been. */
  design?: Design | null
  /** Width over height of the tile; the logo is centred in it. */
  aspect?: number
  className?: string
}) {
  return (
    <Drawing
      drawing={compose(logo(name, variant, design), kind, aspect)}
      label={`${name} as a logo`}
      className={className}
    />
  )
}
