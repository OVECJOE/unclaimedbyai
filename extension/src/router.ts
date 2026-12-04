import { useSyncExternalStore } from "react"

/**
 * The panel's router. The site's components link and navigate by path;
 * the paths the panel has a screen for stay here, and everything else
 * (billing, account, public pages) opens on the website.
 */
const SITE = process.env.EXT_SITE_ORIGIN ?? ""

export type Place = { path: string; query: URLSearchParams; version: number }

const parse = (href: string, version: number): Place => {
  const url = new URL(href, "http://panel")
  return { path: url.pathname, query: url.searchParams, version }
}

let place = parse("/dashboard", 0)
const listeners = new Set<() => void>()

function set(next: Place) {
  place = next
  listeners.forEach((listener) => listener())
}

export const INSIDE =
  /^\/(compare|welcome|check\/\d+|ideas\/[\w-]+|dashboard(\/history(\/\d+(\/results\/[^/]+)?)?|\/watchlist)?)?$/

export function openOnSite(href: string): void {
  void chrome.tabs.create({ url: new URL(href, SITE).toString() })
}

export function navigate(href: string): void {
  const next = parse(href, place.version)
  if (!INSIDE.test(next.path)) return openOnSite(href)
  // The site's front page with a question stays "/", so it is not mistaken
  // for the dashboard a new account is sent to.
  const home = next.path === "/" && !next.query.size
  set({ ...next, path: home ? "/dashboard" : next.path })
  window.scrollTo({ top: 0 })
}

/** Ask the screen on show to load its data again. */
export function refresh(): void {
  set({ ...place, version: place.version + 1 })
}

export function usePlace(): Place {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => place
  )
}
