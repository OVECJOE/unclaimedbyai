"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Prompter, { type PrompterMode } from "@/components/app/prompter"
import { directCheck, generateFilledSearch } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { nameToSlug } from "@/lib/utils"

/**
 * The prompter inside the dashboard. Idea runs the brief through the
 * naming pipeline and lands on the live report. A name goes straight to
 * its live check page; everything on the dashboard is saved, so there is
 * nothing to confirm. A deep link (?brief=…&mode=…) prefills the box,
 * which is how a failed search offers its retry.
 */
export default function DashboardPrompter() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [lastMode, setLastMode] = useState<PrompterMode>("idea")
  const [prefill, setPrefill] = useState<{
    brief: string
    mode: PrompterMode
  } | null>(null)

  // Read once on mount from window, then take the params back out of
  // the address bar so a refresh doesn't re-seed the box.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const brief = params.get("brief")
    const rawMode = params.get("mode")
    if (brief === null && rawMode === null) return
    const mode: PrompterMode = rawMode === "name" ? "name" : "idea"
    params.delete("brief")
    params.delete("mode")
    const query = params.toString()
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    )
    const id = window.setTimeout(
      () => setPrefill({ brief: (brief ?? "").slice(0, 400), mode }),
      0
    )
    return () => window.clearTimeout(id)
  }, [])

  async function onSubmit(value: string) {
    setPending(true)
    setLastMode("idea")
    try {
      // The brief goes through the naming pipeline and the live report
      // streams the results.
      const search = await generateFilledSearch({ query: value, count: 12 })
      router.push(`/dashboard/history/${search.id}`)
    } catch (error) {
      setPending(false)
      toastApiError(error, "Something went wrong. Try again.")
    }
  }

  async function runNameCheck(value: string) {
    setPending(true)
    setLastMode("name")
    try {
      const result = await directCheck({ name: value })
      // The check page is the public surface for one name, and it
      // picks the search up by its id when one already exists.
      router.push(`/check/${nameToSlug(value)}?s=${result.search_id}`)
    } catch (error) {
      setPending(false)
      toastApiError(error, "Could not start that check.")
    }
  }

  return (
    <div className="space-y-3">
      <Prompter
        key={prefill ? "prefilled" : "prompter"}
        defaultValue={prefill?.brief ?? ""}
        defaultMode={prefill?.mode ?? "idea"}
        // Arriving with a mode asked for: put the cursor in the box.
        autoFocus={Boolean(prefill)}
        onSubmit={(value, mode) =>
          mode === "name" ? void runNameCheck(value) : void onSubmit(value)
        }
        pending={pending}
      />
      {pending ? (
        <p
          role="status"
          className="text-sm text-muted-foreground sm:text-center"
        >
          {lastMode === "name"
            ? "Starting the check. It opens on its own page in a moment."
            : "Running the naming studios. Your report opens as the names stream in."}
        </p>
      ) : null}
    </div>
  )
}
