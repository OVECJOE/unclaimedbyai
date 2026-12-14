import localFont from "next/font/local"
import type { FontKey } from "@/lib/wordmark"

// Each one loads only when a wordmark is set in it, never in the page's head.
const sora = localFont({
  src: "../../app/fonts/wordmark/sora.woff2",
  weight: "100 800",
  preload: false,
  display: "swap",
})
const spaceGrotesk = localFont({
  src: "../../app/fonts/wordmark/space-grotesk.woff2",
  weight: "300 700",
  preload: false,
  display: "swap",
})
const outfit = localFont({
  src: "../../app/fonts/wordmark/outfit.woff2",
  weight: "100 900",
  preload: false,
  display: "swap",
})
const bricolage = localFont({
  src: "../../app/fonts/wordmark/bricolage-grotesque.woff2",
  weight: "200 800",
  preload: false,
  display: "swap",
})
const fraunces = localFont({
  src: "../../app/fonts/wordmark/fraunces.woff2",
  weight: "100 900",
  preload: false,
  display: "swap",
})
const syne = localFont({
  src: "../../app/fonts/wordmark/syne.woff2",
  weight: "400 800",
  preload: false,
  display: "swap",
})
const unbounded = localFont({
  src: "../../app/fonts/wordmark/unbounded.woff2",
  weight: "200 900",
  preload: false,
  display: "swap",
})
const manrope = localFont({
  src: "../../app/fonts/wordmark/manrope.woff2",
  weight: "200 800",
  preload: false,
  display: "swap",
})
const youngSerif = localFont({
  src: "../../app/fonts/wordmark/young-serif.woff2",
  weight: "400",
  preload: false,
  display: "swap",
})
const dmSerif = localFont({
  src: "../../app/fonts/wordmark/dm-serif-display.woff2",
  weight: "400",
  preload: false,
  display: "swap",
})
const figtree = localFont({
  src: "../../app/fonts/wordmark/figtree.woff2",
  weight: "300 900",
  preload: false,
  display: "swap",
})
const familjen = localFont({
  src: "../../app/fonts/wordmark/familjen-grotesk.woff2",
  weight: "400 700",
  preload: false,
  display: "swap",
})

const fonts = {
  sora,
  spaceGrotesk,
  outfit,
  bricolage,
  fraunces,
  syne,
  unbounded,
  manrope,
  youngSerif,
  dmSerif,
  figtree,
  familjen,
}

/** The CSS font-family for a wordmark font. */
export function wordmarkFamily(key: FontKey): string {
  if (key === "instrument") return "var(--font-heading), serif"
  return fonts[key].style.fontFamily
}
