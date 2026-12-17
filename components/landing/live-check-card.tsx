"use client"

import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useEffect, useRef } from "react"
import {
  CheckGroup,
  CheckGroups,
  CheckVerdict,
} from "@/components/landing/check-card"
import { Button } from "@/components/ui/button"
import type { Specimen } from "@/lib/landing-reports"
import { useLiveCheck } from "@/lib/use-live-check"
import { nameToSlug } from "@/lib/utils"

/** The verdict's headline, from the website endings: the first thing a
 *  founder wants to know is which address they can have. */
function headline({ domains }: Specimen): string {
  const free = domains.filter((row) => row.tone === "open")
  const com = domains.find((row) => row.label.endsWith(".com"))
  if (com?.tone === "open") return "The .com is free"
  if (!free.length) return "Every ending we checked is taken"
  const endings = free.map((row) => row.label.slice(row.label.indexOf(".")))
  const list =
    endings.length === 1
      ? endings[0]
      : `${endings.slice(0, -1).join(", ")} and ${endings.at(-1)}`
  return `Good to go on ${list}`
}

/**
 * A name checked from the landing page, answered in place: the website
 * endings and usernames fill in as the check lands them, then the full
 * report's chatbots, apps, verdict and score.
 */
export default function LiveCheckCard({
  name,
  searchId,
  sid,
}: {
  name: string
  searchId: number
  /** The visitor's anonymous session; absent when signed in. */
  sid?: string
}) {
  const check = useLiveCheck(name, searchId, sid)
  const ref = useRef<HTMLDivElement>(null)
  const report = `/check/${nameToSlug(name)}?s=${searchId}${sid ? `&sid=${encodeURIComponent(sid)}` : ""}`

  // Bring the answer into view once, when it first appears.
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [])

  const done = check.state === "done" ? check.specimen : null
  const running = check.state === "running" ? check : null

  return (
    <div
      ref={ref}
      aria-live="polite"
      aria-busy={check.state === "running"}
      className="scroll-mt-24 border bg-card text-start shadow-xl shadow-primary/15"
    >
      <div className="flex items-baseline justify-between gap-3 border-b px-4 py-3 sm:px-6">
        <p className="truncate font-heading text-3xl leading-none">{name}</p>
        <p className="shrink-0 font-mono text-[0.6875rem] tracking-[0.14em] text-muted-foreground uppercase">
          {check.state === "running"
            ? "Checking…"
            : check.state === "done"
              ? "Checked just now"
              : "Still working"}
        </p>
      </div>

      {check.state === "failed" ? (
        <div className="space-y-4 p-4 sm:p-6">
          <p className="text-muted-foreground">
            This check is taking longer than usual. Its page keeps following it
            and shows every answer as it lands.
          </p>
          <Button asChild className="w-full sm:w-auto">
            <Link href={report}>Follow the check</Link>
          </Button>
        </div>
      ) : (
        <>
          <CheckGroups>
            <CheckGroup
              title="Websites"
              rows={done?.domains ?? running?.domains ?? null}
              waiting={4}
            />
            <CheckGroup
              title="Usernames"
              rows={done?.handles ?? running?.handles ?? null}
              waiting={4}
            />
            <CheckGroup title="AI chatbots" rows={done?.ai ?? null} />
            <CheckGroup title="Apps" rows={done?.apps ?? null} waiting={1} />
          </CheckGroups>

          {done ? (
            <CheckVerdict
              title={headline(done)}
              detail={done.verdict}
              score={done.score}
              tier={done.tier}
            >
              <Button
                asChild
                variant="outline"
                className="w-full sm:w-auto sm:self-start"
              >
                <Link href={done.href ?? report}>
                  See the full report
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    data-icon="inline-end"
                  />
                </Link>
              </Button>
            </CheckVerdict>
          ) : null}
        </>
      )}
    </div>
  )
}
