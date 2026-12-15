"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import EditLogoButton from "@/components/logo-editor/edit-button"
import Wordmark from "@/components/report/wordmark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ScoreGauge } from "@/components/app/score-gauge"
import { TierBadge } from "@/components/tier-badge"
import { AvailabilityList } from "@/components/dashboard/availability-list"
import { SocialAvailabilityList } from "@/components/dashboard/social-icons"
import { useTurnstile } from "@/components/public/turnstile"
import { ApiError, runCheck, type PendingName, type TraceIdea } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import type { NameResult } from "@/lib/constants"
import { aiAssociationColor, associationText } from "@/lib/name-results"
import { CHECKS, STUDIOS } from "./copy"

export type OpenName = {
  name: string
  idea?: TraceIdea
  round?: number
  result?: NameResult
  pending?: PendingName
}

const Waiting = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-muted-foreground">{children}</p>
)

function Outcome({
  check,
  open,
  linked,
  onSignUp,
}: {
  check: (typeof CHECKS)[number]["key"]
  open: OpenName
  /** Whether there is a full report to point to. */
  linked: boolean
  /** Set for a visitor, whose checks leave chatbots out. */
  onSignUp?: () => void
}) {
  const { name, result, pending } = open
  const snapshot = pending?.job?.snapshot
  if (check === "domains") {
    const domains = result?.domains ?? snapshot?.domains
    // Before a full check only the .com is known: it is why the name
    // was listed.
    return (
      <AvailabilityList
        name={name}
        items={domains?.length ? domains : [{ tld: "com", available: true }]}
      />
    )
  }
  if (check === "social") {
    const socials = result?.socials ?? snapshot?.socials
    return socials?.length ? (
      <SocialAvailabilityList socials={socials} />
    ) : (
      <Waiting>Not checked yet</Waiting>
    )
  }
  if (check === "ai" && onSignUp) {
    return (
      <Button variant="outline" size="sm" onClick={onSignUp}>
        Locked: sign up free
      </Button>
    )
  }
  if (!result) return <Waiting>Not checked yet</Waiting>
  if (check === "ai") {
    return (
      <Badge className={aiAssociationColor(result.aiAssociation)}>
        {associationText(result.aiAssociation, "association")}
      </Badge>
    )
  }
  if (check === "apps") {
    return (
      <Waiting>
        {linked
          ? "Any matches are listed in the full report."
          : "Counted in the score."}
      </Waiting>
    )
  }
  return (
    <div className="flex items-center gap-4">
      <ScoreGauge score={result.score} tier={result.tier} />
      <TierBadge tier={result.tier} />
    </div>
  )
}

/** One name, without leaving the conversation: why it exists, and what
 *  each check looks at, before and after running it. */
export default function NameSheet({
  open,
  reportHref,
  visitor = false,
  onSignUp,
  onClose,
  onMoreLike,
  onChecked,
  onShortage,
}: {
  open: OpenName | null
  /** The full report page, or null where there is none to link to. */
  reportHref: string | null
  visitor?: boolean
  onSignUp?: () => void
  onClose: () => void
  /** Left out when no further round can be asked for. */
  onMoreLike?: (name: string) => void
  onChecked: () => void
  onShortage?: () => void
}) {
  const [firing, setFiring] = useState(false)
  const turnstile = useTurnstile("anonymous_check")
  const job = open?.pending?.job
  const checking = job?.status === "queued" || job?.status === "running"

  async function check(nameId: number) {
    setFiring(true)
    try {
      const sent = await turnstile.verify(
        (token) => runCheck(nameId, { cf_turnstile_token: token }),
        { waitMs: 30000 }
      )
      if (!sent) {
        toast.error(
          "The human check didn't complete. Finish the Cloudflare challenge and retry."
        )
        return
      }
      onChecked()
    } catch (error) {
      if (error instanceof ApiError && error.status === 402 && onShortage) {
        onShortage()
      } else {
        toastApiError(error, "The check failed. Try again in a moment.")
      }
    } finally {
      setFiring(false)
    }
  }

  const idea = open?.idea
  const why = idea?.why ?? open?.result?.rationale
  const origin = idea
    ? `Made as ${STUDIOS[idea.studio].name.toLowerCase()}${open?.round && open.round > 1 ? `, in round ${open.round}` : ""}.`
    : "One of the names on this search."

  return (
    <Sheet open={open !== null} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        {open ? (
          <>
            <SheetHeader>
              <SheetTitle className="font-heading text-4xl break-words text-primary">
                {open.name}
              </SheetTitle>
              <SheetDescription>
                {idea?.say ? `Suggested pronunciation: ${idea.say}. ` : ""}
                {origin}
              </SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-6 pb-8">
              <div className="relative">
                <Wordmark
                  name={open.name}
                  design={open.result?.mark ?? open.pending?.mark}
                  aspect={2.4}
                  className="rounded-2xl"
                />
                <EditLogoButton
                  name={open.name}
                  design={open.result?.mark ?? open.pending?.mark}
                  nameId={open.pending?.id}
                  className="top-2 right-2"
                />
              </div>
              {why ? (
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Why this name
                  </h3>
                  <p>{why}</p>
                </div>
              ) : null}
              {onMoreLike ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => onMoreLike(open.name)}
                >
                  More like {open.name}
                </Button>
              ) : null}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  What the checks look at
                </h3>
                <ul className="divide-y border-y">
                  {CHECKS.map((item) => (
                    <li key={item.key} className="space-y-2 py-4">
                      <h4 className="font-medium">{item.label}</h4>
                      <p className="text-muted-foreground">{item.what}</p>
                      <Outcome
                        check={item.key}
                        open={open}
                        linked={reportHref !== null}
                        onSignUp={visitor ? onSignUp : undefined}
                      />
                    </li>
                  ))}
                </ul>
              </div>
              {visitor ? turnstile.widget : null}
              {open.pending && !open.result ? (
                <Button
                  className="w-full"
                  disabled={firing || checking}
                  onClick={() => void check(open.pending!.id)}
                >
                  {checking
                    ? "Checking…"
                    : visitor
                      ? "Run check, free"
                      : "Run full check, free"}
                </Button>
              ) : open.result && reportHref ? (
                <Button className="w-full" asChild>
                  <Link href={reportHref}>Open the full report</Link>
                </Button>
              ) : null}
              <p className="text-xs text-muted-foreground">
                No check can tell you a name is clear of trademarks. Search your
                trademark office before you commit.
              </p>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
