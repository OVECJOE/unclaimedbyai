"use client"

/**
 * The whole check page for a name with a finished check: the answer and
 * the brand, what to claim, the brand laid out with its pack, the rest of
 * what was found, and keeping it. A bar follows once the answer has
 * scrolled away, so the next step is always one press.
 */
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import BrandStudio from "@/components/check/brand-studio"
import ClaimList from "@/components/check/claim-list"
import KeepDesigns from "@/components/check/keep-designs"
import MoreAbout from "@/components/check/more-about"
import { useDesigns } from "@/components/check/use-designs"
import Verdict from "@/components/check/verdict"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import type { VisitorDesign } from "@/lib/guest"
import { checkView } from "@/lib/check-view"
import { PACK_PRICE } from "@/lib/site"
import type { Design } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

export default function CheckPage({
  name,
  report,
  design: publicDesign,
  shared = null,
  signedIn = false,
}: {
  name: string
  report: CheckReport
  /** The name's own logo. */
  design: Design | null
  /** A visitor's logo from the link that opened the page (?d=). */
  shared?: VisitorDesign | null
  signedIn?: boolean
}) {
  const view = checkView(name, report)
  const designs = useDesigns(name, publicDesign, shared)
  const design = designs.design
  const top = useRef<HTMLDivElement>(null)
  const [past, setPast] = useState(false)
  const domain =
    view.first.find((claim) => claim.kind === "domain")?.label ??
    `${name.toLowerCase()}.com`

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    )
    if (top.current) observer.observe(top.current)
    return () => observer.disconnect()
  }, [])

  const strong = view.standing !== "taken"
  return (
    <>
      <div ref={top}>
        <Verdict
          name={name}
          report={report}
          view={view}
          design={publicDesign}
          designs={designs}
        />
      </div>
      {strong ? <ClaimList name={name} view={view} /> : null}
      {strong ? (
        <BrandStudio
          name={name}
          design={design}
          yours={!!designs.current}
          domain={domain}
          report={report}
          onBuy={() => toast("Checkout comes with the brand pack build.")}
          onFree={() => toast("The free files download from here.")}
        />
      ) : null}
      <MoreAbout
        name={name}
        report={report}
        signedIn={signedIn}
        keep={strong}
      />

      <KeepDesigns
        name={name}
        open={designs.needEmail}
        onConfirmed={() => void designs.confirmed()}
        onClose={designs.dismissEmail}
      />

      {strong ? (
        <div
          aria-hidden={!past}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 backdrop-blur-md transition-transform duration-300",
            past ? "translate-y-0" : "translate-y-full"
          )}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <p className="min-w-0 truncate">
              <span className="font-heading text-2xl">{name}</span>
              <span className="ml-3 hidden text-sm text-muted-foreground sm:inline">
                {view.headline}
              </span>
            </p>
            <div className="flex shrink-0 gap-2">
              <Button asChild variant="outline" className="max-sm:hidden">
                <a href="#claim">Claim it</a>
              </Button>
              <Button asChild>
                <a href="#brand">Brand pack, ${PACK_PRICE}</a>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
