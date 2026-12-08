"use client"

// One server-sent-events connection, kept honest. The page gets frames the
// moment the server has them; if the stream cannot be held (a proxy that
// buffers, a network that drops it again and again), the status says "down"
// and the caller falls back to asking on a timer, so a page is never frozen.
import { useEffect, useRef, useState } from "react"

export type StreamStatus = "off" | "connecting" | "live" | "down" | "ended"

type Handlers = Record<string, (data: unknown) => void>

const MAX_QUIET_ERRORS = 3

/**
 * Opens `url` (or nothing while it is null) and routes each named event to
 * its handler with the JSON already parsed. A `done` event from the server
 * ends the stream for good.
 */
export function useEventStream(
  url: string | null,
  handlers: Handlers,
  /** Open the stream again after the server ends it, while this is true. */
  reopen = false
): StreamStatus {
  // The status belongs to one address; a new address starts over.
  const [state, setState] = useState<{
    url: string | null
    status: StreamStatus
  }>({ url: null, status: "connecting" })
  const [attempt, setAttempt] = useState(0)
  const latest = useRef(handlers)
  const again = useRef(reopen)
  useEffect(() => {
    latest.current = handlers
    again.current = reopen
  })

  useEffect(() => {
    if (!url) return
    const setStatus = (status: StreamStatus) => setState({ url, status })
    if (typeof EventSource === "undefined") {
      queueMicrotask(() => setStatus("down"))
      return
    }
    const source = new EventSource(url, { withCredentials: true })
    let errors = 0
    source.onopen = () => {
      errors = 0
      setStatus("live")
    }
    source.onerror = () => {
      errors += 1
      // The browser reconnects by itself; only a stream that keeps
      // failing, or one it gave up on, is "down".
      if (
        source.readyState === EventSource.CLOSED ||
        errors >= MAX_QUIET_ERRORS
      ) {
        source.close()
        setStatus("down")
      }
    }
    const route = (name: string) => (event: MessageEvent<string>) => {
      let data: unknown = null
      try {
        data = JSON.parse(event.data)
      } catch {
        return
      }
      latest.current[name]?.(data)
    }
    const names = Object.keys(latest.current)
    const listeners = names.map((name) => [name, route(name)] as const)
    for (const [name, listener] of listeners) {
      source.addEventListener(name, listener as EventListener)
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const end = () => {
      source.close()
      setStatus("ended")
      if (again.current) timer = setTimeout(() => setAttempt((n) => n + 1), 500)
    }
    source.addEventListener("done", end)
    return () => {
      clearTimeout(timer)
      source.close()
    }
  }, [url, attempt])

  if (!url) return "off"
  return state.url === url ? state.status : "connecting"
}
