"use client"

import Link from "next/link"
import { useState } from "react"
import Wordmark from "@/components/report/wordmark"
import { SectionHeader } from "@/components/public/section-header"
import { Button } from "@/components/ui/button"
import { PACK_PRICE } from "@/lib/site"
import type { FeaturedSheet } from "@/lib/landing-sheets"
import { cn } from "@/lib/utils"
import { PALETTES } from "@/lib/wordmark"

/** Black or white, whichever reads on a colour. */
function readable(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const light =
    (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return light > 0.55 ? "#1a1a1a" : "#ffffff"
}

function typeface(sheet: FeaturedSheet): string | null {
  const font = sheet.mark?.font
  if (!font) return null
  return font
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase())
}

/** One brand laid out as a board: the logo large, then the same logo on the
 *  other background, stacked, as an app icon, and its colours. Pick any logo
 *  below and the board changes to its brand. */
export default function BrandBoard({ sheets }: { sheets: FeaturedSheet[] }) {
  const first = sheets.find((one) => one.name === "Roastrail") ?? sheets[0]
  const [slug, setSlug] = useState(first?.slug)
  const sheet = sheets.find((one) => one.slug === slug) ?? first
  if (!sheet) return null

  const picked = sheet.mark?.palette
  const palette =
    PALETTES[typeof picked === "number" && PALETTES[picked] ? picked : 0]
  const font = typeface(sheet)
  const swatches = [
    { hex: palette.bg },
    { hex: palette.ink },
    { hex: palette.accent },
  ]
  const common = {
    name: sheet.name,
    design: sheet.mark,
    aspect: 1,
  }

  return (
    <section className="border-b px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl space-y-10">
        <SectionHeader
          title="Get an original logo and its whole brand."
          lede={`Pick any logo to see its brand. The logo files are free with an account; the brand pack, $${PACK_PRICE} a name, has every file to launch with.`}
        />
        <div className="flex sm:justify-center">
          <Button asChild variant="outline" className="max-sm:w-full">
            <Link href="/brand-pack">See the brand pack</Link>
          </Button>
        </div>

        <div
          key={sheet.slug}
          className="grid grid-cols-2 gap-2 lg:grid-cols-4"
          aria-label={`${sheet.name} brand board`}
        >
          <div className="col-span-2 row-span-2">
            <Wordmark fixed {...common} className="w-full" />
          </div>
          <Wordmark fixed {...common} kind="reversed" className="border" />
          <Wordmark fixed {...common} kind="compact" className="border" />
          <div className="flex aspect-square items-center justify-center border bg-muted">
            <Wordmark
              fixed
              name={sheet.name}
              design={sheet.mark}
              kind="icon"
              className="w-3/5"
            />
          </div>
          <div className="flex aspect-square flex-col overflow-hidden border">
            {swatches.map((swatch, index) => (
              <div
                key={index}
                className="flex flex-1 items-end justify-between px-3 pb-2 font-mono text-xs uppercase"
                style={{
                  backgroundColor: swatch.hex,
                  color: readable(swatch.hex),
                }}
              >
                <span>{swatch.hex}</span>
                {index === 0 && font ? (
                  <span className="font-sans normal-case">{font}</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {/* One row that scrolls sideways and stays at the bottom of the
            screen while this section is in view, so a logo can be picked
            without scrolling back up. */}
        <ul className="sticky bottom-0 z-10 -mx-4 flex snap-x [scrollbar-width:thin] gap-2 overflow-x-auto border-t bg-background/95 px-4 py-2 backdrop-blur">
          {sheets.map((one) => (
            <li key={one.slug} className="w-36 shrink-0 snap-start sm:w-44">
              <button
                type="button"
                onClick={() => setSlug(one.slug)}
                aria-label={`Show the ${one.name} brand`}
                aria-pressed={one.slug === sheet.slug}
                className={cn(
                  "block w-full border bg-card p-1.5 transition-colors hover:border-primary",
                  one.slug === sheet.slug &&
                    "border-primary ring-2 ring-primary/30"
                )}
              >
                <Wordmark
                  fixed
                  name={one.name}
                  design={one.mark}
                  aspect={5 / 3}
                  className="rounded-lg"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
