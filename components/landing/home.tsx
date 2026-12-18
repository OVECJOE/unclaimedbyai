/**
 * The landing page under its hero, in the order a visitor goes: what one
 * check answers, what one idea gives back, and what launching with the
 * name looks like. Every logo, name and answer here is real output kept
 * with the page (lib/landing-sample), so the page makes no calls.
 */
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Banner, Post, Story } from "@/components/check/brand-art"
import CourtButton from "@/components/landing/court-button"
import TryIdeaButton from "@/components/landing/try-idea-button"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { SAMPLE } from "@/lib/landing-sample"
import { PACK_PRICE, PACK_PRICE_PRO } from "@/lib/site"
import { nameToSlug } from "@/lib/utils"
import { logo, type Design } from "@/lib/wordmark"

const PLATFORMS: Record<string, string> = {
  x: "X",
  instagram: "Instagram",
  tiktok: "TikTok",
  github: "GitHub",
  youtube: "YouTube",
}

const top = SAMPLE.names[0]

const INSIDE = [
  ["Logo files", "SVG and PNG, light and dark"],
  ["App icon and favicon", "Every size, and favicon.ico"],
  ["Social set", "Profile pictures, banners, posts, a story"],
  ["Print guide", "Six pages, PDF"],
  ["AI tool files", "DESIGN.md, design tokens, a theme"],
  ["Proof of the check", "The dated record, PDF"],
] as const
const checkHref = (name: string) => `/check/${nameToSlug(name)}`

function Heading({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-5xl leading-[0.95] tracking-tight text-balance md:text-6xl lg:text-7xl">
        {title}
      </h2>
      <p className="max-w-xl text-xl text-pretty text-muted-foreground">
        {text}
      </p>
      {children}
    </div>
  )
}

function Row({ label, free }: { label: string; free: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 py-2.5">
      <span className="min-w-0 truncate">{label}</span>
      <span
        className={
          free
            ? "font-semibold text-primary"
            : "font-semibold text-muted-foreground"
        }
      >
        {free ? "Free" : "Taken"}
      </span>
    </li>
  )
}

/** What one check answers, shown as the check page shows it. */
export function CheckSection() {
  const check = SAMPLE.check
  const domain = `${check.name.toLowerCase()}.com`
  return (
    <section className="border-t px-4 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16">
        <Heading
          title="Every answer about a name, on one page."
          text="Every website ending, the usernames, the app stores and what AI chatbots already think it is. Asked live, answered in about twenty seconds. The first check of any name is free."
        >
          <FocusPrompterButton mode="name" className="max-sm:w-full">
            Check a name
            <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
          </FocusPrompterButton>
        </Heading>

        <figure className="border bg-card shadow-2xl shadow-primary/15">
          <div className="grid gap-8 p-6 sm:p-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] xl:items-center">
            <div className="space-y-6">
              <p className="font-heading text-5xl leading-[0.95] tracking-tight sm:text-6xl">
                {domain} is free.
              </p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5">
                <div className="space-y-1">
                  <dt className="text-sm">Website addresses</dt>
                  <dd className="text-lg font-semibold">
                    {check.domainsFree} of {check.domainsOf} free
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm">Usernames</dt>
                  <dd className="text-lg font-semibold">
                    {check.socialsFree} of {check.socialsOf} free
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm">App stores</dt>
                  <dd className="text-lg font-semibold">
                    {check.apps
                      ? `${check.apps} doing the same job`
                      : "No look-alikes"}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm">AI chatbots</dt>
                  <dd className="text-lg font-semibold">
                    Free account to read
                  </dd>
                </div>
              </dl>
            </div>
            <div className="border">
              <Wordmark
                name={top.name}
                design={top.design as Design}
                aspect={1.2}
                fixed
              />
            </div>
          </div>
          <div className="grid gap-x-10 border-t px-6 py-4 sm:px-10 md:grid-cols-2">
            <ul className="divide-y">
              {check.domains.slice(0, 5).map((row) => (
                <Row key={row.domain} label={row.domain} free={row.free} />
              ))}
            </ul>
            <ul className="divide-y max-md:border-t">
              {check.socials.map((row) => (
                <Row
                  key={row.platform}
                  label={PLATFORMS[row.platform] ?? row.platform}
                  free={row.free}
                />
              ))}
            </ul>
          </div>
        </figure>
      </div>
    </section>
  )
}

/** What one idea gives back: names, each free on the .com, each a brand. */
export function IdeaSection() {
  const shown = SAMPLE.names.slice(0, 6)
  return (
    <section className="border-t bg-muted/40 px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-end lg:gap-16">
          <Heading
            title="No name yet? Describe the idea."
            text={`About a minute later: names whose .com is confirmed free, each drawn as a brand. For this idea, ${SAMPLE.written} names were written, ${SAMPLE.comTaken} had a taken .com, and ${SAMPLE.names.length} were kept.`}
          >
            <FocusPrompterButton mode="idea" className="max-sm:w-full">
              Name your idea
              <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
            </FocusPrompterButton>
          </Heading>
          <figure className="border border-foreground bg-background shadow-xl shadow-primary/15">
            <blockquote className="p-6 font-heading text-2xl leading-snug text-pretty sm:p-8 sm:text-3xl">
              “{SAMPLE.idea}”
            </blockquote>
            <figcaption className="flex flex-col gap-4 border-t p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span className="text-muted-foreground">
                The idea these names came from.
              </span>
              <TryIdeaButton idea={SAMPLE.idea} />
            </figcaption>
          </figure>
        </div>
        {/* Three on a phone, where each card fills the screen. */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-sm:[&>*:nth-child(n+4)]:hidden">
          {shown.map((name) => (
            <Link
              key={name.name}
              href={checkHref(name.name)}
              className="group flex flex-col border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/15 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
            >
              <Wordmark
                name={name.name}
                design={name.design as Design}
                aspect={1.6}
                fixed
              />
              <div className="flex items-start justify-between gap-3 border-t p-5">
                <div className="space-y-1">
                  <p className="text-lg font-semibold">
                    <span className="sr-only">{name.name}: </span>
                    {name.name.toLowerCase()}.com is free
                  </p>
                  {name.why ? (
                    <p className="text-sm text-pretty text-muted-foreground">
                      {name.why}
                    </p>
                  ) : null}
                </div>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Launching with the name: the pack's own pieces, drawn from the logo. */
export function PackSection() {
  const full = logo(top.name, 0, top.design as Design)
  const domain = `${top.name.toLowerCase()}.com`
  return (
    <section className="border-t px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-end lg:gap-16">
          <Heading
            title="Then launch with it."
            text={`The brand pack is $${PACK_PRICE} once, $${PACK_PRICE_PRO} with Pro. Every piece is drawn from your logo at each platform's real size, like these for ${top.name}. Change the logo whenever you like and download it all again, free. The logo files alone are free.`}
          >
            <Button asChild size="lg" className="max-sm:w-full">
              <Link href="/brand-pack">
                See the brand pack
                <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
              </Link>
            </Button>
          </Heading>
          <dl className="divide-y border-y">
            {INSIDE.map(([what, detail]) => (
              <div key={what} className="flex justify-between gap-6 py-3">
                <dt className="font-medium">{what}</dt>
                <dd className="text-right text-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* The story's column is as wide as makes it exactly as tall as the
            banner and posts beside it. */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.47fr)]">
          <div className="grid content-start gap-5">
            <Banner
              full={full}
              width={1500}
              height={500}
              domain={domain}
              className="border"
            />
            <div className="grid grid-cols-2 gap-5">
              <Post
                full={full}
                kind="logo"
                domain={domain}
                className="border"
              />
              <Post
                full={full}
                kind="launch"
                domain={domain}
                className="border"
              />
            </div>
          </div>
          <Story
            full={full}
            name={top.name}
            domain={domain}
            className="border max-lg:mx-auto max-lg:max-w-72"
          />
        </div>
      </div>
    </section>
  )
}

/** The idea itself, before any name: one line, with its own page. */
export function CourtLine() {
  return (
    <section className="border-t px-4 py-16 md:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
            Doubt the idea itself? Put it on trial.
          </h2>
          <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
            The courtroom finds who already sells it, a prosecutor questions
            you, and a jury gives a verdict. The hearing is free.
          </p>
        </div>
        <CourtButton />
      </div>
    </section>
  )
}
