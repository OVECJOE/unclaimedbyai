"use client"

import { useSyncExternalStore } from "react"

/** Whether a media query holds now, and again whenever it changes. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (change) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", change)
      return () => list.removeEventListener("change", change)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
