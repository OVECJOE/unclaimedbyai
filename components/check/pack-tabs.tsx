"use client"

/**
 * The brand pack's contents, made for this name and shown as they will be
 * used: the files for AI tools, the brand on each social platform at its
 * real size, the pages of the brand guide, and the record of the check.
 */
import type { Brand } from "@/components/brand/brand-previews"
import {
  Calendar03Icon,
  InstagramIcon,
  Link01Icon,
  LinkedinIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import CheckRecord from "@/components/check/check-record"
import { Banner, LinkCard, Post, Story } from "@/components/check/brand-art"
import { Drawing } from "@/components/report/wordmark"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CheckReport } from "@/lib/api"
import { designMd, themeCss, tokensJson } from "@/lib/brand-pack/files"
import { cssVars, stack } from "@/lib/brand-pack/theme"
import { compose } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

function File({ name, size }: { name: string; size?: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-x-4 text-sm">
      <span>{name}</span>
      {size ? <span>{size}</span> : null}
    </p>
  )
}

/* For AI tools ------------------------------------------------------------ */

const SHOWN = 24

function Code({ file, text }: { file: string; text: string }) {
  const lines = text.trimEnd().split("\n")
  return (
    <figure className="flex min-w-0 flex-col border bg-[#14111D] text-[#E7E3F3]">
      <figcaption className="border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/85">
        {file}
      </figcaption>
      <pre className="flex-1 overflow-hidden p-4 font-mono text-[0.6875rem] leading-relaxed whitespace-pre-wrap">
        {lines.slice(0, SHOWN).join("\n")}
      </pre>
      {lines.length > SHOWN ? (
        <p className="border-t border-white/10 px-4 py-2 text-xs text-white/85">
          {lines.length - SHOWN} more lines in the file
        </p>
      ) : null}
    </figure>
  )
}

function ForAi({ brand }: { brand: Brand }) {
  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-pretty text-muted-foreground">
        Put these three files in your project. Lovable, v0, Cursor and Claude
        Code read them and build in {brand.name}&rsquo;s colours, type and
        shapes, in light and dark, instead of their own defaults.
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        <Code file="DESIGN.md" text={designMd(brand.name, brand.theme)} />
        <Code file="tokens.json" text={tokensJson(brand.theme)} />
        <Code file="globals.css" text={themeCss(brand.theme)} />
      </div>
    </div>
  )
}

/* Social ------------------------------------------------------------------ */

/** One piece of artwork, shown where it will be seen. Above it, where it
 *  goes and each file it comes as, at its size in pixels. */
function Piece({
  title,
  icon,
  files,
  className,
  children,
}: {
  title: string
  /** The platform's own mark, beside its name. */
  icon: IconSvgElement
  files: [string, string][]
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="flex items-center gap-2.5 font-heading text-2xl leading-none">
          <HugeiconsIcon icon={icon} className="size-5 shrink-0" />
          {title}
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {files.map(([file, size]) => (
            <span key={file}>
              {file} <span className="font-semibold tabular-nums">{size}</span>
            </span>
          ))}
        </span>
      </figcaption>
      <div className="border bg-white text-[#0F1419] shadow-xl shadow-primary/10">
        {children}
      </div>
    </figure>
  )
}

function Social({
  brand,
  handle,
  domain,
  joined,
}: {
  brand: Brand
  handle: string
  domain: string
  joined: string
}) {
  const { full, name } = brand
  const icon = compose(full, "icon")
  return (
    <div
      className="grid items-start gap-x-6 gap-y-10 lg:grid-cols-12"
      style={cssVars(brand.theme)}
    >
      {/* An X profile, then the posts under it, beside a story. */}
      <div className="flex flex-col gap-10 lg:col-span-8">
        <Piece
          title="X"
          icon={NewTwitterIcon}
          files={[
            ["Header", "1500 × 500"],
            ["Profile picture", "400 × 400"],
          ]}
        >
          <Banner full={full} width={1500} height={500} ground="dark" />
          <div className="px-5 pb-5">
            <div className="-mt-[10%] w-[20%] rounded-full border-4 border-white bg-white">
              <Drawing
                drawing={icon}
                label={`${name} profile picture`}
                className="rounded-full"
              />
            </div>
            <p className="mt-3 text-xl leading-tight font-bold">{name}</p>
            <p className="text-[#536471]">@{handle}</p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#536471]">
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon icon={Link01Icon} className="size-4" />
                <span className="text-[#1D9BF0]">{domain}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
                Joined {joined}
              </span>
            </p>
          </div>
        </Piece>

        <Piece
          title="Instagram posts"
          icon={InstagramIcon}
          files={[["Three posts", "1080 × 1080"]]}
        >
          <div className="grid grid-cols-3 gap-0.5 bg-white">
            <Post full={full} kind="logo" domain={domain} />
            <Post full={full} kind="launch" domain={domain} />
            <Post full={full} kind="symbol" domain={domain} />
          </div>
        </Piece>
      </div>

      <Piece
        title="Instagram story"
        icon={InstagramIcon}
        files={[["Story", "1080 × 1920"]]}
        className="mx-auto w-full max-w-sm lg:col-span-4 lg:max-w-none"
      >
        {/* The story as the app shows it: the progress line and the
            account across the top. */}
        <div className="relative">
          <Story full={full} name={name} domain={domain} />
          <div className="absolute inset-x-0 top-0 space-y-3 p-3">
            <div className="h-0.5 bg-white/40">
              <div className="h-full w-2/5 bg-white" />
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span className="w-8 shrink-0 overflow-hidden rounded-full">
                <Drawing drawing={icon} label={`${name} profile picture`} />
              </span>
              {handle}
            </div>
          </div>
        </div>
      </Piece>

      <Piece
        title="LinkedIn"
        icon={LinkedinIcon}
        files={[
          ["Banner", "1584 × 396"],
          ["Company logo", "300 × 300"],
        ]}
        className="lg:col-span-7"
      >
        <Banner full={full} width={1584} height={396} />
        <div className="px-5 pb-5">
          <div className="-mt-[7%] w-[16%] border-4 border-white bg-white">
            <Drawing drawing={icon} label={`${name} company logo`} />
          </div>
          <p className="mt-3 text-xl leading-tight font-semibold">{name}</p>
          <p className="text-[#666]">{domain}</p>
        </div>
      </Piece>

      <Piece
        title="Link preview"
        icon={Link01Icon}
        files={[["Shown when the site is shared", "1200 × 630"]]}
        className="lg:col-span-5"
      >
        {/* A link sent in a chat, as the other person sees it. */}
        <div className="space-y-2 bg-[#F4F4F6] p-5">
          <p className="w-fit bg-white px-3 py-2 text-sm">
            Have a look:{" "}
            <span className="text-[#1D6FE0]">https://{domain}</span>
          </p>
          <div className="border bg-white">
            <LinkCard full={full} domain={domain} />
            <div className="border-t px-3 py-2.5">
              <p className="text-sm font-semibold">{name}</p>
              <p className="text-sm text-[#666]">{domain}</p>
            </div>
          </div>
        </div>
      </Piece>
    </div>
  )
}

/* Brand guide ------------------------------------------------------------- */

function Page({
  n,
  title,
  ground,
  children,
}: {
  n: number
  title: string
  ground?: string
  children: React.ReactNode
}) {
  return (
    <figure className="flex flex-col gap-2">
      <div
        className="relative flex aspect-[1.414] flex-col border bg-white p-[5%] text-[#16131F] shadow-xl shadow-primary/10"
        style={ground ? { background: ground } : undefined}
      >
        {children}
      </div>
      <File name={`${String(n).padStart(2, "0")} ${title}`} />
    </figure>
  )
}

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${n >> 16} ${(n >> 8) & 255} ${n & 255}`
}

function Guide({ brand }: { brand: Brand }) {
  const { full, name, theme } = brand
  const wide = compose(full, "wide", 3)
  const bare = { ...wide, els: wide.els.slice(1) }
  const heading = { fontFamily: stack(theme.heading) }
  const body = { fontFamily: stack(theme.body) }
  const label = "text-[0.5625rem] font-semibold sm:text-[0.6875rem]"
  const colours: [string, string][] = [
    ["Primary", theme.light.primary],
    ["Ink", theme.light.foreground],
    ["Ground", theme.logo.bg],
    ["Surface", theme.light.muted],
  ]
  const donts: [string, React.CSSProperties][] = [
    ["Do not stretch it", { transform: "scaleX(1.45)" }],
    ["Do not recolour it", { filter: "hue-rotate(150deg) saturate(1.6)" }],
    ["Do not tilt it", { transform: "rotate(-12deg)" }],
  ]
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={body}>
      <Page n={1} title="Cover" ground={theme.logo.bg}>
        <div className="flex flex-1 items-center justify-center">
          <Drawing drawing={bare} label={`${name} logo`} className="w-3/5" />
        </div>
        <p className={label} style={{ color: theme.logo.ink }}>
          {name} brand guide
        </p>
      </Page>

      <Page n={2} title="The logo">
        <p className={label}>The logo, and the space it needs</p>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-3/5 p-[6%] outline outline-1 outline-[#16131F]/40 outline-dashed">
            <Drawing drawing={bare} label={`${name} logo with clear space`} />
          </div>
        </div>
        <p className="text-[0.5625rem] leading-snug sm:text-[0.625rem]">
          Keep clear space round it the height of its first letter. Never
          smaller than 24 pixels high on screen or 8 mm in print.
        </p>
      </Page>

      <Page n={3} title="Versions">
        <p className={label}>One logo, four shapes</p>
        <div className="grid flex-1 grid-cols-4 items-center gap-[4%] py-[4%]">
          <Drawing drawing={compose(full, "wide", 1)} label="Wide" />
          <Drawing drawing={compose(full, "compact", 1)} label="Stacked" />
          <Drawing drawing={compose(full, "reversed", 1)} label="Reversed" />
          <div className="flex aspect-square items-center justify-center bg-[#F2F1F5]">
            <Drawing
              drawing={compose(full, "icon")}
              label="Icon"
              className="w-3/5"
            />
          </div>
        </div>
        <div className={cn("grid grid-cols-4 gap-[4%]", label)}>
          <span>Wide</span>
          <span>Stacked</span>
          <span>Reversed</span>
          <span>Icon</span>
        </div>
      </Page>

      <Page n={4} title="Colour">
        <p className={label}>Colour</p>
        <div className="mt-[4%] grid flex-1 grid-cols-4 gap-[3%]">
          {colours.map(([title, hex]) => (
            <div key={title} className="flex flex-col">
              <div
                className="flex-1 border border-black/5"
                style={{ background: hex }}
              />
              <p className="mt-1.5 text-[0.5625rem] font-semibold sm:text-[0.625rem]">
                {title}
              </p>
              <p className="text-[0.5rem] sm:text-[0.5625rem]">{hex}</p>
              <p className="text-[0.5rem] sm:text-[0.5625rem]">
                RGB {rgb(hex)}
              </p>
            </div>
          ))}
        </div>
      </Page>

      <Page n={5} title="Type">
        <p className={label}>
          {theme.heading.family} and {theme.body.family}
        </p>
        <div className="flex flex-1 items-end justify-between gap-[5%]">
          <p
            className="text-[clamp(3rem,9vw,6rem)] leading-[0.8]"
            style={heading}
          >
            Aa
          </p>
          <div className="min-w-0 flex-1 space-y-[3%] pb-[2%]">
            <p
              className="truncate text-xl leading-tight sm:text-2xl"
              style={heading}
            >
              {name} heading
            </p>
            <p className="text-[0.625rem] leading-snug sm:text-xs">
              Body text sits at 16 pixels with room to breathe. Buttons and
              labels use the same face at 14.
            </p>
          </div>
        </div>
      </Page>

      <Page n={6} title="What not to do">
        <p className={label}>Keep it as it is drawn</p>
        <div className="grid flex-1 grid-cols-3 items-center gap-[5%]">
          {donts.map(([title, style]) => (
            <div key={title} className="space-y-2">
              <div className="flex aspect-square items-center justify-center overflow-hidden bg-[#F2F1F5]">
                <div className="w-4/5" style={style}>
                  <Drawing drawing={bare} label={title} />
                </div>
              </div>
              <p className="text-[0.5625rem] leading-tight sm:text-[0.625rem]">
                {title}
              </p>
            </div>
          ))}
        </div>
      </Page>
    </div>
  )
}

export default function PackTabs({
  brand,
  report,
  domain,
}: {
  brand: Brand
  report: CheckReport
  domain: string
}) {
  const handle =
    report.socials.find((s) => s.handle)?.handle ?? brand.name.toLowerCase()
  return (
    <Tabs defaultValue="ai" className="gap-8">
      <TabsList className="h-auto w-full justify-start overflow-x-auto">
        <TabsTrigger value="ai">For your AI tools</TabsTrigger>
        <TabsTrigger value="social">Social</TabsTrigger>
        <TabsTrigger value="guide">Brand guide</TabsTrigger>
        <TabsTrigger value="proof">Proof</TabsTrigger>
      </TabsList>
      <TabsContent value="ai">
        <ForAi brand={brand} />
      </TabsContent>
      <TabsContent value="social">
        <Social
          brand={brand}
          handle={handle}
          domain={domain}
          joined={new Date(report.created_at).toLocaleString("en-GB", {
            month: "long",
            year: "numeric",
          })}
        />
      </TabsContent>
      <TabsContent value="guide">
        <Guide brand={brand} />
      </TabsContent>
      <TabsContent value="proof">
        <CheckRecord name={brand.name} full={brand.full} report={report} />
      </TabsContent>
    </Tabs>
  )
}
