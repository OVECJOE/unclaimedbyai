"use client"

import { useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { fit, wordmark } from "@/lib/wordmark"
import { wordmarkFamily } from "@/components/report/wordmark-fonts"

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

/** A name set as a logo, filling its box. The box sets the size: give it a
 *  height or an aspect ratio. */
export default function Wordmark({
  name,
  variant,
  className,
  share,
}: {
  name: string
  variant: number
  className?: string
  share?: number
}) {
  const mark = wordmark(name, variant)
  const { palette, detail, text } = mark
  const head = text.slice(0, 1)
  const rest = text.slice(1)
  const ink = { color: palette.ink }
  const accent = { color: palette.accent }

  let body: React.ReactNode = text
  if (detail === "accent-first") {
    body = (
      <>
        <span style={accent}>{head}</span>
        {rest}
      </>
    )
  } else if (detail === "accent-last") {
    body = (
      <>
        {text.slice(0, -1)}
        <span style={accent}>{text.slice(-1)}</span>
      </>
    )
  } else if (detail === "accent-tail") {
    body = (
      <>
        {text.slice(0, -3)}
        <span style={accent}>{text.slice(-3)}</span>
      </>
    )
  } else if (detail === "stop") {
    body = (
      <>
        {text}
        <span style={accent}>.</span>
      </>
    )
  } else if (detail === "bar") {
    body = (
      <span className="relative inline-block">
        {text}
        <span
          aria-hidden
          className="absolute -bottom-[0.1em] left-0 h-[0.07em] w-[0.9em] rounded-full"
          style={{ background: palette.accent }}
        />
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label={`${name} as a logo`}
      className={cn(
        "@container flex items-center justify-center overflow-hidden",
        className
      )}
      style={{ background: palette.background }}
    >
      <span
        aria-hidden
        className="leading-none whitespace-nowrap"
        style={{
          ...ink,
          fontFamily: wordmarkFamily(mark.font),
          fontWeight: mark.weight,
          letterSpacing: `${mark.tracking}em`,
          fontSize: `${fit(mark, share) * 100}cqw`,
        }}
      >
        {body}
      </span>
    </span>
  )
}
