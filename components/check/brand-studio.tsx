"use client"

/**
 * The brand, laid out the way it will be used: every version of the logo,
 * its icon in a browser tab, its colours and type, then the pack's real
 * contents for this name. One price, paid once.
 */
import { Download04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BrandFonts,
  useBrand,
  type Brand,
} from "@/components/brand/brand-previews"
import PackTabs from "@/components/check/pack-tabs"
import { Drawing } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import type { CheckReport } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { useEdit } from "@/lib/logo-edit"
import { buildKit } from "@/lib/logo-kit"
import { packPrice, startPack } from "@/lib/pack"
import { stack } from "@/lib/brand-pack/theme"
import { PACK_PRICE, PACK_PRICE_PRO } from "@/lib/site"
import { compose, type Design } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

/** A tile of the brand board: the thing itself, then what it is. */
function Tile({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={cn("flex flex-col border bg-card", className)}>
      <div className="flex flex-1 flex-col">{children}</div>
      <figcaption className="border-t px-4 py-2.5 text-sm">{label}</figcaption>
    </figure>
  )
}

function Board({ brand, domain }: { brand: Brand; domain: string }) {
  const { full, name } = brand
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Tile
        label="Stacked, for square spaces"
        className="col-span-2 row-span-2"
      >
        <Drawing
          drawing={compose(full, "compact", 1.5)}
          label={`${name} logo, stacked`}
          className="h-full"
        />
      </Tile>
      <Tile label="Reversed, for dark grounds">
        <Drawing
          drawing={compose(full, "reversed", 1.25)}
          label={`${name} logo, reversed`}
        />
      </Tile>
      <Tile label="App icon">
        <div className="flex aspect-[1.25] items-center justify-center bg-muted">
          <Drawing
            drawing={compose(full, "icon")}
            label={`${name} app icon`}
            className="w-2/5"
          />
        </div>
      </Tile>
      <Tile label="Favicon, drawn for 16 pixels" className="col-span-2">
        {/* The favicon where it lives: a browser tab, on the address the
            check found free. */}
        <div className="flex flex-1 flex-col justify-end bg-muted px-4 pt-6">
          <div className="flex w-60 max-w-[75%] items-center gap-2 border border-b-0 bg-card px-3 py-2">
            <Drawing
              drawing={compose(full, "favicon")}
              label={`${name} favicon`}
              className="size-4 shrink-0"
            />
            <span className="truncate text-xs">{name}</span>
          </div>
          <div className="border bg-card px-3 py-2">
            <span className="block truncate bg-muted px-3 py-1 text-xs">
              {domain}
            </span>
          </div>
        </div>
      </Tile>
    </div>
  )
}

function ColoursAndType({ brand }: { brand: Brand }) {
  const { theme, name } = brand
  const swatches: [string, string][] = [
    ["Primary", theme.light.primary],
    ["Ink", theme.light.foreground],
    ["Surface", theme.light.muted],
    ["Logo ground", theme.logo.bg],
  ]
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="grid grid-cols-4 border bg-card">
        {swatches.map(([label, hex]) => (
          <div key={label} className="flex flex-col border-r last:border-r-0">
            <div
              className="min-h-28 flex-1 border-b"
              style={{ background: hex }}
            />
            <div className="space-y-0.5 px-3 py-2.5">
              <p className="text-sm">{label}</p>
              <p className="text-sm tabular-nums">{hex}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-rows-[1fr_auto] border bg-card">
        <p
          className="flex items-center px-5 py-4 text-5xl leading-none tracking-tight"
          style={{ fontFamily: stack(theme.heading) }}
        >
          {name}
        </p>
        <div className="grid grid-cols-2 border-t text-sm">
          <p className="border-r px-4 py-2.5">
            Headings in{" "}
            <span style={{ fontFamily: stack(theme.heading) }}>
              {theme.heading.family}
            </span>
          </p>
          <p className="px-4 py-2.5">
            Everything else in{" "}
            <span style={{ fontFamily: stack(theme.body) }}>
              {theme.body.family}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function BrandStudio({
  name,
  design,
  yours = false,
  domain,
  report,
  designId,
}: {
  name: string
  design: Design | null
  /** The logo is one the visitor designed: the pack is theirs. */
  yours?: boolean
  /** A free address for the name, for the browser tab. */
  domain: string
  report: CheckReport
  /** The visitor's design showing, when it is one, to keep with the order. */
  designId?: string | null
}) {
  const brand = useBrand(name, design)
  // What is bought is what is drawn: the visitor's own edits included.
  const edited = useEdit(name)
  const shown = edited ?? design
  const [busy, setBusy] = useState<"buy" | "free" | null>(null)
  const [price, setPrice] = useState(PACK_PRICE)
  const [pro, setPro] = useState(false)

  useEffect(() => {
    packPrice()
      .then((found) => {
        setPrice(found.amount_minor / 100)
        setPro(found.pro)
      })
      .catch(() => undefined)
  }, [])

  async function buy() {
    if (!shown || busy) return
    setBusy("buy")
    try {
      const { checkout_url } = await startPack({
        name,
        design: shown,
        designId,
      })
      window.location.assign(checkout_url)
    } catch (error) {
      toastApiError(error, "The checkout did not open. Try again.")
      setBusy(null)
    }
  }

  async function free() {
    if (busy) return
    setBusy("free")
    try {
      const link = document.createElement("a")
      link.href = URL.createObjectURL(await buildKit(name, 0, shown))
      link.download = `${name.toLowerCase()}-logo-files.zip`
      link.click()
      URL.revokeObjectURL(link.href)
    } finally {
      setBusy(null)
    }
  }
  return (
    <section
      id="brand"
      className="scroll-mt-20 border-t bg-sidebar px-4 py-16 md:py-24"
    >
      <BrandFonts theme={brand.theme} />
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="max-w-2xl space-y-4">
          <h2 className="font-heading text-5xl leading-[1.02] tracking-tight text-balance md:text-6xl">
            {name}, as a brand.
          </h2>
          <p className="text-lg text-pretty text-muted-foreground">
            One logo in every shape you will need, the colours and type that go
            with it, and everything your tools need to use them.
          </p>
        </div>

        <div className="space-y-3">
          <Board brand={brand} domain={domain} />
          <ColoursAndType brand={brand} />
        </div>

        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <h3 className="font-heading text-4xl leading-tight">
              What is in the pack
            </h3>
            <p className="text-pretty text-muted-foreground">
              Every file below is already made for {name}. Change the logo and
              they all change with it.
            </p>
          </div>
          <PackTabs brand={brand} report={report} domain={domain} />
        </div>

        <div className="grid gap-6 bg-foreground p-6 text-background sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="space-y-2">
            <p className="font-heading text-4xl leading-tight">
              {yours ? "Your" : "The"} {name} brand pack, ${price}
            </p>
            <p className="max-w-2xl text-pretty text-background/80">
              {pro
                ? `Paid once, yours for good, at the Pro price. The link to the files comes by email, so you can download them again whenever you need.`
                : `Paid once, yours for good. The link to the files comes by email, so you can download them again whenever you need. $${PACK_PRICE_PRO} with Pro.`}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            <Button
              size="lg"
              className="max-sm:w-full"
              disabled={!shown || busy !== null}
              onClick={() => void buy()}
            >
              {busy === "buy" ? "Opening checkout…" : "Get the brand pack"}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="text-background hover:bg-background/10 hover:text-background max-sm:w-full"
              disabled={busy !== null}
              onClick={() => void free()}
            >
              <HugeiconsIcon icon={Download04Icon} data-icon="inline-start" />
              {busy === "free" ? "Making the files…" : "Free logo files"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
