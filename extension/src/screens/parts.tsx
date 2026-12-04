import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { usePlace } from "../router"

/** Load a screen's data, again whenever the panel is asked to refresh. */
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const { version } = usePlace()
  const [state, setState] = useState<{
    key: string
    data?: T
    error?: string
  } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let stale = false
    load().then(
      (data) => !stale && setState({ key, data }),
      (error: unknown) =>
        !stale &&
        setState({
          key,
          error: error instanceof Error ? error.message : "That didn't load.",
        })
    )
    return () => {
      stale = true
    }
    // `load` is new on every render; the key says when it changed.
  }, [key, version, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data: state?.key === key ? state.data : undefined,
    error: state?.key === key ? state.error : undefined,
    retry: () => setAttempt((current) => current + 1),
  }
}

export function Waiting({
  error,
  retry,
}: {
  error?: string
  retry: () => void
}) {
  return error ? (
    <div role="alert" className="space-y-3 p-4">
      <p className="text-sm text-muted-foreground">{error}</p>
      <Button variant="outline" onClick={retry}>
        Try again
      </Button>
    </div>
  ) : (
    <p role="status" className="p-4 text-sm text-muted-foreground">
      Loading…
    </p>
  )
}
