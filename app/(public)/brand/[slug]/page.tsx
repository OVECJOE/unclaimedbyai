import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { ApiError, type BrandSheet } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import { SITE_NAME } from "@/lib/site"
import { cn } from "@/lib/utils"
import { PALETTES, type Palette } from "@/lib/wordmark"

export const dynamic = "force-dynamic"

const load = cache(async (slug: string): Promise<BrandSheet | null> => {
  try {
    return await apiServer<BrandSheet>(
      `/api/v1/sheets/${encodeURIComponent(slug)}`
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const sheet = await load((await params).slug)
  if (!sheet) return { title: "Brand sheet", robots: { index: false } }
  const title = `${sheet.name}: brand sheet`
  const description = `The logo, colours and typeface for ${sheet.name}, and whether its .com, usernames and app store name are free.`
  return {
    title,
    description,
    // A shared page is for the people it was sent to, not for search.
    robots: { index: false, follow: false },
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
  }
}

const label =
  "text-xs font-semibold tracking-wider text-muted-foreground uppercase"

/** The palette a name's design picked, or the first when it has none. */
function paletteOf(sheet: BrandSheet): Palette {
  const picked = sheet.mark?.palette
  return PALETTES[typeof picked === "number" && PALETTES[picked] ? picked : 0]
}

/** Black or white, whichever reads on a colour. */
function readable(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const light =
    (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return light > 0.55 ? "#1a1a1a" : "#ffffff"
}

function typeface(sheet: BrandSheet): string | null {
  const font = sheet.mark?.font
  if (!font) return null
  return font
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase())
}

function Answer({
  title,
  value,
  good,
  note,
}: {
  title: string
  value: string
  good: boolean | null
  note?: string
}) {
  return (
    <div className="bg-background p-5">
      <p className={label}>{title}</p>
      <p
        className={cn(
          "mt-2 font-heading text-3xl leading-none",
          good === true && "text-green-700 dark:text-green-400",
          good === false && "text-destructive"
        )}
      >
        {value}
      </p>
      {note ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{note}</p>
      ) : null}
    </div>
  )
}

export default async function BrandSheetPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const sheet = await load((await params).slug)
  if (!sheet) notFound()
  const palette = paletteOf(sheet)
  const font = typeface(sheet)
  const com = sheet.domains.find((d) => d.tld === "com")
  const swatches: { name: string; hex: string }[] = [
    { name: "Background", hex: palette.bg },
    { name: "Ink", hex: palette.ink },
    { name: "Accent", hex: palette.accent },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-16">
      <p className={label}>Brand sheet</p>
      <h1 className="mt-3 font-heading text-5xl leading-none sm:text-7xl">
        {sheet.name}
      </h1>
      {sheet.about ? (
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          {sheet.about}
        </p>
      ) : null}

      <section aria-label="Logo" className="mt-10 grid gap-2 sm:grid-cols-3">
        <Wordmark
          name={sheet.name}
          variant={sheet.variant}
          design={sheet.mark}
          aspect={4 / 3}
          className="rounded-2xl"
        />
        <Wordmark
          name={sheet.name}
          variant={sheet.variant}
          design={sheet.mark}
          kind="reversed"
          aspect={4 / 3}
          className="rounded-2xl border"
        />
        <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border bg-muted">
          <Wordmark
            name={sheet.name}
            variant={sheet.variant}
            design={sheet.mark}
            kind="icon"
            className="w-1/3"
          />
        </div>
      </section>

      <section aria-label="Colours and type" className="mt-10">
        <h2 className={label}>Colours and type</h2>
        {/* One row of equal tiles, so nothing is left with empty space. */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {swatches.map((swatch) => (
            <div
              key={swatch.name}
              className="flex aspect-[4/3] flex-col justify-end rounded-xl border p-4"
              style={{ backgroundColor: swatch.hex }}
            >
              <p
                className="text-sm font-medium"
                style={{ color: readable(swatch.hex) }}
              >
                {swatch.name}
              </p>
              <p
                className="font-mono text-xs uppercase"
                style={{ color: readable(swatch.hex) }}
              >
                {swatch.hex}
              </p>
            </div>
          ))}
          {font ? (
            <div className="flex aspect-[4/3] flex-col justify-between rounded-xl border bg-card p-4">
              <p className={label}>Typeface</p>
              <p className="font-heading text-3xl leading-none break-words">
                {font}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {sheet.checked_at ? (
        <section aria-label="Availability" className="mt-10">
          <h2 className={label}>Is it free?</h2>
          <div className="mt-3 grid gap-px border bg-border sm:grid-cols-3">
            <Answer
              title="Web address"
              value={
                com?.free === true
                  ? ".com free"
                  : com?.free === false
                    ? ".com taken"
                    : ".com unknown"
              }
              good={com?.free ?? null}
              note={
                sheet.domains
                  .filter((d) => d.free && d.tld !== "com")
                  .map((d) => `.${d.tld}`)
                  .join(" ") || undefined
              }
            />
            <Answer
              title="Usernames"
              value={
                sheet.handles
                  ? `${sheet.handles.free} of ${sheet.handles.of} free`
                  : "Not checked"
              }
              good={
                sheet.handles && sheet.handles.free === sheet.handles.of
                  ? true
                  : null
              }
            />
            <Answer
              title="App stores"
              value={
                sheet.app_store
                  ? sheet.app_store.free
                    ? "Free"
                    : "In use"
                  : "Not checked"
              }
              good={sheet.app_store ? sheet.app_store.free : null}
              note={
                sheet.app_store && !sheet.app_store.free
                  ? "An app already has this name."
                  : undefined
              }
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Checked{" "}
            {new Date(sheet.checked_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
              timeZone: "UTC",
            })}
            . Names get claimed, so check again before you commit.
          </p>
        </section>
      ) : null}

      <section className="mt-14 border bg-muted/40 p-6 sm:p-8">
        <h2 className="font-heading text-3xl leading-tight sm:text-4xl">
          Have an idea of your own?
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Describe it in a sentence. {SITE_NAME} finds names that are free as a
          .com, draws a logo for the best ones, and checks usernames and app
          stores, in about a minute.
        </p>
        <Button asChild className="mt-5 w-full sm:w-auto" size="lg">
          <Link href="/">Name my idea</Link>
        </Button>
      </section>
    </div>
  )
}
