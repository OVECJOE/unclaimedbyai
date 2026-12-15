"use client"

import { useMemo, useSyncExternalStore } from "react"
import type { Design } from "@/lib/wordmark"

/** A person's edits to a name's logo are kept in their browser, under the
 *  name, so a guest can edit without an account and every place that shows
 *  the name shows the same logo. */
const EVENT = "logo-edit"
const key = (name: string) => `logo-edit:${name.toLowerCase()}`

function subscribe(listen: () => void) {
  window.addEventListener(EVENT, listen)
  window.addEventListener("storage", listen)
  return () => {
    window.removeEventListener(EVENT, listen)
    window.removeEventListener("storage", listen)
  }
}

export function saveEdit(name: string, design: Design | null) {
  try {
    if (design) window.localStorage.setItem(key(name), JSON.stringify(design))
    else window.localStorage.removeItem(key(name))
  } catch {
    // A full or blocked store: the edit lasts until the page closes.
  }
  window.dispatchEvent(new Event(EVENT))
}

/** The design the person made for this name, or null if they have not. */
export function useEdit(name: string): Design | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key(name))
      } catch {
        return null
      }
    },
    () => null
  )
  return useMemo(() => {
    if (!raw) return null
    try {
      return JSON.parse(raw) as Design
    } catch {
      return null
    }
  }, [raw])
}
