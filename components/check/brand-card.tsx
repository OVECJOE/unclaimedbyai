"use client"

/**
 * The name's logo as the check page first shows it: large, on its own
 * colour, with the two things a person does when it is not quite right:
 * ask for another, or tell us about the business and get one that fits.
 *
 * Every logo the visitor makes stays in a row under it, the name's own
 * logo first, so they can go back to one. The one showing has a link to
 * share, and the page says how many people designed this name this week.
 */
import {
  Link01Icon,
  MagicWand01Icon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { toast } from "sonner"
import type { Designs } from "@/components/check/use-designs"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toastApiError } from "@/lib/api-errors"
import type { Design } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

function Thumb({
  name,
  design,
  label,
  active,
  onClick,
}: {
  name: string
  design: Design | null
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="outline"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-auto w-24 shrink-0 overflow-hidden p-0",
        active && "ring-2 ring-primary ring-offset-2"
      )}
    >
      {/* A size- class keeps the button's icon sizing off the logo. */}
      {design ? (
        <Wordmark
          name={name}
          design={design}
          aspect={1.6}
          fixed
          className="size-full"
        />
      ) : (
        <span className="flex aspect-[1.6] w-full items-center justify-center bg-muted text-xs text-muted-foreground">
          No logo yet
        </span>
      )}
    </Button>
  )
}

export default function BrandCard({
  name,
  publicDesign,
  designs,
  className,
}: {
  name: string
  /** The name's own logo, which every visitor sees first. */
  publicDesign: Design | null
  /** The visitor's own logos for it; absent where nobody can design. */
  designs?: Designs
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [brief, setBrief] = useState("")
  const [copied, setCopied] = useState(false)
  const original = designs?.publicDesign ?? publicDesign
  const design = designs?.design ?? original
  const designing = !!designs?.designing
  const waiting = designing || !design

  async function redesign(text?: string) {
    if (!designs) return
    try {
      await designs.redesign(text)
      setOpen(false)
    } catch (error) {
      toastApiError(error, "The designer gave nothing this time. Try again.")
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error("Copy the link from the address bar.")
    }
  }

  const mine = designs?.mine ?? []
  const people = designs?.people ?? 0
  return (
    <figure className={cn("space-y-3", className)}>
      <div className="relative overflow-hidden border shadow-2xl shadow-primary/20">
        {design ? (
          <Wordmark
            name={name}
            design={design}
            aspect={1.6}
            fixed={!!designs?.current}
          />
        ) : (
          <div
            className={cn(
              "aspect-[1.6] w-full bg-muted",
              !designs?.missing && "animate-pulse"
            )}
          />
        )}
        {waiting ? (
          <p className="absolute inset-x-0 bottom-0 border-t bg-card px-4 py-2.5 text-sm">
            {designs?.missing && !designing
              ? `${name} has no logo yet. Draw one for it.`
              : `Drawing a logo for ${name}. This takes up to a minute.`}
          </p>
        ) : null}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Only said when true, and never who. */}
        <span className="text-sm">
          {people >= 2
            ? `${people} people designed a logo for ${name} this week.`
            : null}
        </span>
        {designs ? (
          <span className="flex flex-wrap gap-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={designing}
              onClick={() => void redesign()}
            >
              <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" />
              {!designs.signedIn
                ? design
                  ? "Sign up free to draw another"
                  : "Sign up free to draw one"
                : design
                  ? "Another"
                  : "Draw a logo"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={designing}
              onClick={() =>
                designs.signedIn ? setOpen(true) : void redesign()
              }
            >
              <HugeiconsIcon icon={MagicWand01Icon} data-icon="inline-start" />
              Describe it
            </Button>
            {designs.current ? (
              <Button variant="ghost" size="sm" onClick={() => void share()}>
                <HugeiconsIcon
                  icon={copied ? Tick02Icon : Link01Icon}
                  data-icon="inline-start"
                />
                {copied ? "Link copied" : "Copy link"}
              </Button>
            ) : null}
          </span>
        ) : null}
      </figcaption>

      {designs && mine.length ? (
        <div className="space-y-2">
          <p className="text-sm">Your logos for {name}</p>
          <div className="flex gap-2 overflow-x-auto pt-1 pb-2 pl-1">
            <Thumb
              name={name}
              design={original}
              label={`${name}'s first logo`}
              active={!designs.current}
              onClick={() => designs.choose(null)}
            />
            {mine.map((item, index) => (
              <Thumb
                key={item.id}
                name={name}
                design={item.design}
                label={`Your logo ${mine.length - index}`}
                active={designs.current?.id === item.id}
                onClick={() => designs.choose(item.id)}
              />
            ))}
          </div>
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What is {name}?</DialogTitle>
            <DialogDescription>
              A sentence or two: what it does and who it is for. Every logo
              drawn from now on starts from it, and so does your brand pack.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="brand-brief">About the business</Label>
            <Textarea
              id="brand-brief"
              rows={4}
              maxLength={600}
              value={brief}
              onChange={(event) => setBrief(event.target.value)}
              placeholder="A booking app for independent hair salons. Calm, premium, for owners who hate admin."
            />
          </div>
          <DialogFooter>
            <Button
              className="max-sm:w-full"
              disabled={designing || brief.trim().length < 8}
              onClick={() => void redesign(brief.trim())}
            >
              Draw it from this
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </figure>
  )
}
