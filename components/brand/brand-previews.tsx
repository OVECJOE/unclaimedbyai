"use client"

/**
 * A brand shown at work, the moment a name has one: its website's first
 * screen, its icon on a phone, its social profile and an app screen, all
 * drawn from the same theme the brand pack's files are written from.
 */
import { useMemo } from "react"
import { Drawing, shownDesign } from "@/components/report/wordmark"
import {
  cssVars,
  fontsHref,
  brandTheme,
  type BrandTheme,
} from "@/lib/brand-pack/theme"
import { luminance } from "@/lib/brand-pack/colour"
import { useEdit } from "@/lib/logo-edit"
import {
  compose,
  logo,
  type Composed,
  type Design,
  type Logo,
} from "@/lib/wordmark"
import { cn } from "@/lib/utils"

export type Brand = { name: string; full: Logo; theme: BrandTheme }

/** The name's logo and theme, following the visitor's own edits, or null
 *  while the name has no drawn mark. */
export function useBrand(name: string, design?: Design | null): Brand | null {
  const edited = useEdit(name)
  return useMemo(() => {
    const full = logo(name, shownDesign(design, edited))
    return full
      ? { name, full, theme: brandTheme(full.palette, full.font) }
      : null
  }, [name, design, edited])
}

/** The theme's two typefaces, loaded once for the page. */
export function BrandFonts({ theme }: { theme: BrandTheme }) {
  return <link rel="stylesheet" href={fontsHref(theme)} precedence="default" />
}

/** The logo with no background of its own, in the colours that read on a
 *  page of the given lightness. */
function onPage(full: Logo, pageIsLight: boolean, aspect = 4): Composed {
  const logoIsLight = luminance(full.palette.bg) > 0.4
  const drawing = compose(
    full,
    logoIsLight === pageIsLight ? "wide" : "reversed",
    aspect
  )
  return { ...drawing, els: drawing.els.slice(1) }
}

const FRAME =
  "overflow-hidden rounded-xl border bg-card shadow-lg shadow-primary/10"

/** The first screen of the brand's website. */
export function SitePreview({
  brand,
  domain,
  className,
}: {
  brand: Brand
  /** The address to show: one the check found free. */
  domain?: string
  className?: string
}) {
  const { theme, full, name } = brand
  const address =
    domain ?? `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`
  return (
    <figure className={cn(FRAME, className)} style={cssVars(theme)}>
      <div className="flex items-center justify-center border-b bg-muted px-3 py-1.5">
        <span className="rounded-md bg-background px-3 py-0.5 font-mono text-[0.625rem] text-muted-foreground">
          {address}
        </span>
      </div>
      <div
        className="bg-(--b-bg) px-5 pt-3 pb-6 text-(--b-fg)"
        style={{ fontFamily: "var(--b-body)" }}
      >
        <div className="flex items-center justify-between gap-4">
          <Drawing
            drawing={onPage(full, true)}
            label={`${name} logo`}
            className="w-24"
          />
          <div className="flex items-center gap-3 text-[0.625rem] text-(--b-muted-fg)">
            <span>Product</span>
            <span>Pricing</span>
            <span className="rounded-(--b-radius) bg-(--b-primary) px-2.5 py-1 font-semibold text-(--b-primary-fg)">
              Sign up
            </span>
          </div>
        </div>
        <p
          className="mt-7 text-[1.65rem] leading-[1.05] font-semibold tracking-tight text-balance"
          style={{ fontFamily: "var(--b-heading)" }}
        >
          Meet {name}.
        </p>
        <p className="mt-2 max-w-[22ch] text-[0.6875rem] leading-snug text-(--b-muted-fg)">
          Your first page, already in your colours and type.
        </p>
        <div className="mt-4 flex gap-2 text-[0.625rem] font-semibold">
          <span className="rounded-(--b-radius) bg-(--b-primary) px-3 py-1.5 text-(--b-primary-fg)">
            Get started
          </span>
          <span className="rounded-(--b-radius) border border-(--b-border) bg-(--b-card) px-3 py-1.5">
            Learn more
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        {name}&rsquo;s website, on brand
      </figcaption>
    </figure>
  )
}

/** The brand's icon on a phone's home screen, among other apps. */
export function PhonePreview({
  brand,
  className,
}: {
  brand: Brand
  className?: string
}) {
  const icon = compose(brand.full, "icon")
  return (
    <figure className={cn(FRAME, "bg-[#16131F] p-4", className)}>
      <div className="grid grid-cols-4 gap-x-3 gap-y-3.5">
        {Array.from({ length: 8 }, (_, index) =>
          index === 5 ? (
            <div key={index} className="flex flex-col items-center gap-1">
              <Drawing
                drawing={icon}
                label={`${brand.name} app icon`}
                className="aspect-square rounded-[22%]"
              />
              <span className="max-w-full truncate text-[0.5625rem] text-white">
                {brand.name}
              </span>
            </div>
          ) : (
            <div key={index} className="flex flex-col items-center gap-1">
              <span className="aspect-square w-full rounded-[22%] bg-white/10" />
              <span className="h-1.5 w-2/3 rounded-full bg-white/10" />
            </div>
          )
        )}
      </div>
      <figcaption className="sr-only">
        {brand.name}&rsquo;s icon on a phone
      </figcaption>
    </figure>
  )
}

/** The brand's social profile: banner, picture, name and handle. */
export function SocialPreview({
  brand,
  className,
}: {
  brand: Brand
  className?: string
}) {
  const { full, name, theme } = brand
  const handle = name.toLowerCase().replace(/[^a-z0-9_]/g, "")
  return (
    <figure
      className={cn(FRAME, "bg-white text-[#0F1419]", className)}
      style={cssVars(theme)}
    >
      <Drawing drawing={compose(full, "compact", 3)} label={`${name} banner`} />
      <div className="relative px-4 pb-4">
        <div className="-mt-7 flex items-end justify-between">
          <Drawing
            drawing={compose(full, "icon")}
            label={`${name} profile picture`}
            className="size-14 rounded-full border-4 border-white"
          />
          <span className="rounded-full bg-[#0F1419] px-3 py-1 text-[0.625rem] font-bold text-white">
            Follow
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-tight font-bold">{name}</p>
        <p className="text-[0.6875rem] text-[#536471]">@{handle}</p>
      </div>
      <figcaption className="sr-only">{name}&rsquo;s social profile</figcaption>
    </figure>
  )
}

/** A screen of the brand's own app, built with its theme. */
export function AppPreview({
  brand,
  dark = false,
  className,
}: {
  brand: Brand
  dark?: boolean
  className?: string
}) {
  const { theme, full, name } = brand
  const bars = [38, 62, 45, 80, 58, 92, 70]
  return (
    <figure
      className={cn(FRAME, "flex bg-(--b-bg) text-(--b-fg)", className)}
      style={{
        ...cssVars(theme, dark ? "dark" : "light"),
        fontFamily: "var(--b-body)",
      }}
    >
      <div className="flex w-1/3 shrink-0 flex-col gap-1 border-r border-(--b-border) bg-(--b-card) p-3 text-[0.625rem]">
        <Drawing
          drawing={onPage(full, !dark, 3.2)}
          label={`${name} logo`}
          className="mb-2 w-full"
        />
        <span className="rounded-(--b-radius) bg-(--b-secondary) px-2 py-1 font-semibold">
          Home
        </span>
        <span className="px-2 py-1 text-(--b-muted-fg)">Customers</span>
        <span className="px-2 py-1 text-(--b-muted-fg)">Settings</span>
      </div>
      <div className="flex-1 space-y-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <p
            className="text-sm font-semibold"
            style={{ fontFamily: "var(--b-heading)" }}
          >
            This week
          </p>
          <span className="rounded-(--b-radius) bg-(--b-primary) px-2 py-1 text-[0.5625rem] font-semibold text-(--b-primary-fg)">
            New
          </span>
        </div>
        <div className="rounded-(--b-radius) border border-(--b-border) bg-(--b-card) p-2.5">
          <div className="flex h-16 items-end gap-1.5">
            {bars.map((height, index) => (
              <span
                key={index}
                className={cn(
                  "flex-1 rounded-t-sm",
                  index === 5 ? "bg-(--b-primary)" : "bg-(--b-muted)"
                )}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <span className="block h-2 w-full rounded-full bg-(--b-muted)" />
          <span className="block h-2 w-4/5 rounded-full bg-(--b-muted)" />
        </div>
      </div>
      <figcaption className="sr-only">{name}&rsquo;s app, on brand</figcaption>
    </figure>
  )
}
