"use client"

/**
 * What to claim, in the order to claim it: the addresses people type, then
 * every free username, each one press away. Below, what else is free, what
 * is taken, and what could not be confirmed, said plainly.
 */
import {
  ArrowUpRight01Icon,
  Copy01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { registrarLink } from "@/lib/affiliate"
import type { Claim, CheckView } from "@/lib/check-view"

const SIGN_UP: Record<string, string> = {
  x: "https://x.com/i/flow/signup",
  instagram: "https://www.instagram.com/accounts/emailsignup/",
  tiktok: "https://www.tiktok.com/signup",
  youtube: "https://www.youtube.com/create_channel",
  github: "https://github.com/signup",
}

function registerHref(domain: string): string {
  const link = registrarLink("report-domains", domain)
  return (
    link?.href ??
    `https://www.namecheap.com/domains/registration/results.aspx?domain=${domain}`
  )
}

function CopyHandle({ handle }: { handle: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Copy ${handle}`}
      onClick={async () => {
        await navigator.clipboard
          .writeText(handle.replace(/^@/, ""))
          .catch(() => undefined)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1600)
      }}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} />
    </Button>
  )
}

function Row({ claim, index }: { claim: Claim; index: number }) {
  const href =
    claim.kind === "domain" ? registerHref(claim.key) : SIGN_UP[claim.key]
  return (
    <li
      className="row-in grid grid-cols-[2rem_1fr] items-start gap-x-4 gap-y-3 py-5 sm:grid-cols-[2.5rem_1fr_auto] sm:items-center"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <span className="pt-1.5 text-sm tabular-nums sm:pt-0">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-heading text-2xl leading-none break-all sm:text-3xl">
            {claim.label}
          </span>
          <span className="text-sm text-muted-foreground">
            {claim.kind === "handle" ? `on ${claim.where}` : "free"}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">{claim.why}</p>
      </div>
      <div className="col-start-2 flex items-center gap-1 sm:col-start-3">
        {claim.kind === "handle" ? <CopyHandle handle={claim.label} /> : null}
        <Button
          asChild
          variant={index === 0 ? "default" : "outline"}
          className="max-sm:flex-1"
        >
          <a href={href} target="_blank" rel="noopener sponsored">
            {claim.kind === "domain" ? "Register it" : `Open ${claim.where}`}
            <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" />
          </a>
        </Button>
      </div>
    </li>
  )
}

function Rest({
  title,
  items,
  note,
}: {
  title: string
  items: string[]
  note?: string
}) {
  if (!items.length) return null
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-sm leading-relaxed">{items.join("   ")}</p>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  )
}

export default function ClaimList({
  name,
  view,
}: {
  name: string
  view: CheckView
}) {
  return (
    <section id="claim" className="scroll-mt-24 border-t px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-20">
        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-heading text-5xl leading-[1.02] tracking-tight text-balance">
            Claim it, in this order.
          </h2>
          <p className="text-lg text-pretty text-muted-foreground">
            Names get taken in the days after someone checks them. Take the
            address and the usernames for {name} now; each takes a minute.
          </p>
          <p className="text-xs text-muted-foreground">
            Register links go to Namecheap, which pays us a small fee. You pay
            the same.
          </p>
        </div>
        <div className="min-w-0 space-y-10">
          <ol className="divide-y border-y">
            {view.first.map((claim, index) => (
              <Row
                key={claim.label + claim.where}
                claim={claim}
                index={index}
              />
            ))}
          </ol>
          <div className="grid gap-8 sm:grid-cols-3">
            <Rest title="Also free" items={view.alsoFree} />
            <Rest title="Taken" items={view.taken} />
            <Rest
              title="Could not confirm"
              items={view.unsure}
              note="These did not answer clearly. Look them up at the registrar or on the platform before you count on them."
            />
          </div>
        </div>
      </div>
    </section>
  )
}
