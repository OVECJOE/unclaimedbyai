"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { AvailabilityList } from "@/components/dashboard/availability-list"
import ShortageDialog from "@/components/dashboard/shortage-dialog"
import { SocialAvailabilityList } from "@/components/dashboard/social-icons"
import {
  API_ORIGIN,
  ApiError,
  getSearchResults,
  listChecks,
  runCheck,
  type PendingName,
} from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { liveStepLabel } from "@/lib/step-label"
import { useEventStream } from "@/lib/use-event-stream"
import { cn } from "@/lib/utils"

const EVERY_MS = 3000
const GIVE_UP_MS = 180_000

type Job = NonNullable<PendingName["job"]>

const isActive = (job?: Job | null) =>
  job?.status === "queued" || job?.status === "running"

/**
 * Runs a check from the report page and stays with it: a first check shows
 * each answer as it arrives, a fresh one waits for the new report. The page
 * reloads its data when the check lands.
 */
export default function RunCheck({
  nameId,
  name,
  searchId,
  latestAttempt,
  reportHref,
  initialJob,
  className,
}: {
  nameId: number
  name: string
  searchId: number
  /** The newest finished attempt; 0 for a name never checked. */
  latestAttempt: number
  /** Where the newest report is shown. */
  reportHref: string
  initialJob?: Job | null
  className?: string
}) {
  const router = useRouter()
  const first = latestAttempt === 0
  const [running, setRunning] = useState(isActive(initialJob))
  const [starting, setStarting] = useState(false)
  const [job, setJob] = useState<Job | null>(initialJob ?? null)
  const [problem, setProblem] = useState<string | null>(null)
  const [short, setShort] = useState(false)

  const finish = useCallback(() => {
    setRunning(false)
    router.replace(reportHref, { scroll: false })
    router.refresh()
  }, [router, reportHref])

  // The answer arrives over the search's own live stream: a first check
  // when the name shows up in the results, a fresh one when its attempt
  // number goes up. Asking on a timer is only the net under it, for a
  // stream that cannot be held or one that closed before the answer.
  const status = useEventStream(
    running
      ? `${API_ORIGIN}/api/v1/searches/${searchId}/stream?q=${encodeURIComponent(name)}`
      : null,
    {
      message: (data) => {
        const frame = data as {
          items?: { id: number; attempt?: number }[]
          pending?: { id: number; job?: Job }[]
        }
        const item = frame.items?.find((one) => one.id === nameId)
        if (first && item) return finish()
        if (!first && item && (item.attempt ?? 0) > latestAttempt) {
          toast.success("Fresh results are in.")
          return finish()
        }
        const next = frame.pending?.find((one) => one.id === nameId)?.job
        if (next) setJob(next)
        if (next?.status === "failed" || next?.status === "canceled") {
          setRunning(false)
          setProblem("The check didn't finish. Try it again.")
        }
      },
    }
  )
  const asking = running && (status === "down" || status === "ended")

  useEffect(() => {
    if (!asking) return
    let stopped = false
    let timer = 0
    const began = Date.now()
    async function poll() {
      try {
        if (first) {
          const results = await getSearchResults(searchId, { q: name })
          if (stopped) return
          if (results.items.some((item) => item.id === nameId)) return finish()
          const next = results.pending.find((item) => item.id === nameId)?.job
          if (next) setJob(next)
          if (next?.status === "failed" || next?.status === "canceled") {
            setRunning(false)
            setProblem("The check didn't finish. Try it again.")
            return
          }
        } else {
          const attempts = await listChecks(nameId)
          if (stopped) return
          if (attempts.some((item) => item.attempt_no > latestAttempt)) {
            toast.success("Fresh results are in.")
            return finish()
          }
        }
      } catch {
        // A missed poll is not a failed check; the next one asks again.
      }
      if (stopped) return
      if (Date.now() - began > GIVE_UP_MS) {
        setRunning(false)
        setProblem(
          "This is taking longer than usual. Reload the page in a little while."
        )
        return
      }
      timer = window.setTimeout(poll, EVERY_MS)
    }
    timer = window.setTimeout(poll, EVERY_MS)
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [asking, first, searchId, name, nameId, latestAttempt, finish])

  async function start() {
    setStarting(true)
    setProblem(null)
    setJob(null)
    try {
      await runCheck(nameId, {})
      setRunning(true)
    } catch (error) {
      if (error instanceof ApiError && error.status === 402) setShort(true)
      // Already under way, from another tab perhaps: follow that one.
      else if (error instanceof ApiError && error.status === 409)
        setRunning(true)
      else toastApiError(error, "The check couldn't start. Try again.")
    } finally {
      setStarting(false)
    }
  }

  const snapshot = job?.snapshot
  return (
    <div className={cn("space-y-3", className)}>
      <Button
        size={first ? "lg" : "default"}
        variant={first ? "default" : "outline"}
        className="w-full"
        disabled={running || starting}
        onClick={() => void start()}
      >
        {running
          ? "Checking…"
          : starting
            ? "Starting…"
            : first
              ? "Run full check, free"
              : "Check again"}
      </Button>
      <div role="status" className="space-y-3 empty:hidden">
        {running ? (
          <>
            <span aria-hidden="true" className="block h-1.5 bg-muted">
              <span
                className="block h-full bg-primary transition-[width] duration-700"
                style={{ width: `${Math.max(job?.progress ?? 0, 8)}%` }}
              />
            </span>
            <p className="text-xs text-muted-foreground">
              {job
                ? liveStepLabel(job)
                : "Asking registries, social sites, chatbots and the App Store."}
            </p>
          </>
        ) : null}
        {problem ? <p className="text-sm text-destructive">{problem}</p> : null}
      </div>
      {running && snapshot ? (
        <div className="space-y-2">
          {snapshot.domains?.length ? (
            <AvailabilityList name={name} items={snapshot.domains} />
          ) : null}
          {snapshot.socials?.length ? (
            <SocialAvailabilityList socials={snapshot.socials} />
          ) : null}
        </div>
      ) : null}
      <ShortageDialog open={short} kind="credits" onOpenChange={setShort} />
    </div>
  )
}
