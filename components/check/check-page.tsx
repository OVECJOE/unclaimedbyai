"use client"

/**
 * The whole check page for a name with a finished check: the answer and
 * the brand, what to claim, the brand laid out with its pack, the rest of
 * what was found, and keeping it. A bar follows once the answer has
 * scrolled away, so the next step is always one press.
 */
import { useEffect, useRef, useState } from "react"
import BrandStudio from "@/components/check/brand-studio"
import ClaimList from "@/components/check/claim-list"
import MoreAbout from "@/components/check/more-about"
import { useDesigns } from "@/components/check/use-designs"
import Verdict from "@/components/check/verdict"
import ShortageDialog from "@/components/dashboard/shortage-dialog"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import type { VisitorDesign } from "@/lib/guest"
import { checkView } from "@/lib/check-view"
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
  // A logo is drawn within minutes of the check, or not at all.
  const [expected] = useState(
    () => Date.now() - new Date(report.created_at).getTime() < 5 * 60_000
  )
  const designs = useDesigns(name, publicDesign, shared, signedIn, expected)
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
          designId={designs.current?.id}
          signedIn={signedIn}
        />
      ) : null}
      <MoreAbout
        name={name}
        report={report}
        signedIn={signedIn}
        keep={strong}
      />

      <ShortageDialog
        open={designs.short}
        kind="logos"
        onOpenChange={designs.setShort}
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
              {design ? (
                <>
                  <Button asChild variant="outline" className="max-sm:hidden">
                    <a href="#claim">Claim it</a>
                  </Button>
                  <Button asChild>
                    <a href="#brand">Get the brand pack</a>
                  </Button>
                </>
              ) : (
                <Button asChild>
                  <a href="#claim">Claim it</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
