"use client"

// A small list kept in this browser's storage and shared between every
// component that reads the same key, so a pin set in one place shows in
// another at once. Nothing here goes to the server: it is for things that
// only matter on this device, like what you pinned or last looked at.
import { useCallback, useMemo, useSyncExternalStore } from "react"

const EVENT = "uba-local-list"

function read(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener("storage", callback)
  }
}

export function writeLocal(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // A full or blocked store only means the choice is not remembered.
  }
  window.dispatchEvent(new Event(EVENT))
}

/** The raw stored text for a key; empty on the server and when unset. */
export function useLocalText(key: string): string {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => ""
  )
}

export function useLocalList(
  key: string
): [string[], (next: string[]) => void] {
  const text = useLocalText(key)
  const list = useMemo(() => {
    try {
      const parsed: unknown = text ? JSON.parse(text) : []
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : []
    } catch {
      return []
    }
  }, [text])
  const set = useCallback(
    (next: string[]) => writeLocal(key, JSON.stringify(next)),
    [key]
  )
  return [list, set]
}
