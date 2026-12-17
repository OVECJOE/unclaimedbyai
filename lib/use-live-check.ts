"use client"

import { useEffect, useState } from "react"
import {
  API_ORIGIN,
  ApiError,
  getReport,
  getSearch,
  getSearchResults,
  type PendingName,
  type SearchResultsPayload,
} from "@/lib/api"
import {
  reportToSpecimen,
  snapshotToRows,
  type Row,
  type Specimen,
} from "@/lib/landing-reports"

const POLL_MS = 1500
/** Polls in a row that may fail before the card gives up. */
const MAX_FAILURES = 4

export type LiveCheck =
  | {
      state: "running"
      domains: Row[] | null
      handles: Row[] | null
    }
  | { state: "done"; specimen: Specimen }
  | { state: "failed" }

type Frame = Pick<SearchResultsPayload, "items" | "pending">

/**
 * One direct check, followed from start to finish: the answers stream in
 * as the check lands them, then the finished report replaces them.
 *
 * The stream is the fast path; a poll runs underneath whenever the stream
 * is not delivering, so a proxy that buffers or a dropped connection only
 * makes it slower, never stuck.
 */
export function useLiveCheck(
  name: string,
  searchId: number,
  sid?: string
): LiveCheck {
  const [check, setCheck] = useState<LiveCheck>({
    state: "running",
    domains: null,
    handles: null,
  })

  useEffect(() => {
    let finished = false
    let streaming = false
    let failures = 0
    let loading = false
    const controller = new AbortController()

    async function finish() {
      if (loading || finished) return
      loading = true
      try {
        const search = await getSearch(searchId, sid)
        const publicId = search.names[0]?.latest_check?.public_id
        if (!publicId) throw new Error("The check has no report yet")
        const report = await getReport(publicId)
        if (controller.signal.aborted) return
        finished = true
        setCheck({ state: "done", specimen: reportToSpecimen(name, report) })
      } catch {
        // A replaced check's failure is not this card's news.
        if (controller.signal.aborted) return
        loading = false
        // The report can trail the results by a moment; past that, stop.
        failures += 1
        if (failures >= MAX_FAILURES) {
          finished = true
          setCheck({ state: "failed" })
        }
      }
    }

    function take({ items, pending }: Frame) {
      if (finished) return
      if (items.length > 0) {
        void finish()
        return
      }
      const job = pending[0]?.job
      if (job?.status === "failed" || job?.status === "canceled") {
        finished = true
        setCheck({ state: "failed" })
        return
      }
      const snapshot = job?.snapshot
      if (snapshot)
        setCheck({ state: "running", ...snapshotToRows(name, snapshot) })
    }

    const poll = window.setInterval(() => {
      if (finished || streaming || document.hidden) return
      getSearchResults(searchId, {
        anonSessionId: sid,
        signal: controller.signal,
      })
        .then(take)
        .catch((error) => {
          if (controller.signal.aborted) return
          if (error instanceof ApiError && error.status === 429) return
          failures += 1
          if (failures >= MAX_FAILURES) {
            finished = true
            setCheck({ state: "failed" })
          }
        })
    }, POLL_MS)

    let source: EventSource | null = null
    if (typeof EventSource !== "undefined") {
      const params = new URLSearchParams()
      if (sid) params.set("anon_session_id", sid)
      source = new EventSource(
        `${API_ORIGIN}/api/v1/searches/${searchId}/stream?${params}`,
        { withCredentials: true }
      )
      const standDown = () => {
        streaming = false
        source?.close()
      }
      source.onmessage = (event) => {
        let frame: Frame & { pending: PendingName[] }
        try {
          frame = JSON.parse(event.data)
        } catch {
          return
        }
        streaming = true
        take(frame)
      }
      // `done` when the run settles, `error` for a refusal or a dropped
      // line: either way the poll above takes over.
      source.addEventListener("done", standDown)
      source.addEventListener("error", standDown)
    }

    return () => {
      controller.abort()
      window.clearInterval(poll)
      source?.close()
    }
  }, [name, searchId, sid])

  return check
}
