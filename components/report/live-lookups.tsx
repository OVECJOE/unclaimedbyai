"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { getLookups, startLookups, type NameLookup } from "@/lib/api"
import type { ReportTab } from "@/lib/report-tiles"

const LABEL: Record<NameLookup["kind"], string> = {
  play: "Google Play",
  instagram: "Instagram",
  tiktok: "TikTok",
}

const names = (items: NameLookup[]) =>
  new Intl.ListFormat("en").format(items.map((item) => LABEL[item.kind]))

const TAB: Record<NameLookup["kind"], ReportTab> = {
  play: "apps",
  instagram: "handles",
  tiktok: "handles",
}

/** Opening a name asks the slower sites. Says, for each tab of the report,
 *  which are still out or failed, and reloads the report as each answer
 *  lands in it. */
export function useLookups(nameId: number | null) {
  const router = useRouter()
  const [items, setItems] = useState<NameLookup[]>([])

  useEffect(() => {
    if (nameId === null) return
    const id = nameId
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    let landed = 0
    async function follow(ask: typeof getLookups) {
      try {
        const next = (await ask(id)).items
        if (stopped) return
        setItems(next)
        const done = next.filter((item) => item.status === "done").length
        if (done > landed) router.refresh()
        landed = done
        if (next.some((item) => item.status === "pending")) {
          timer = setTimeout(() => follow(getLookups), 4000)
        }
      } catch {
        // Not allowed or not reachable: the report stands as it is.
        if (!stopped) setItems([])
      }
    }
    follow(startLookups)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [nameId, router])

  const on = (tab: ReportTab, status: NameLookup["status"]) =>
    names(
      items.filter((item) => TAB[item.kind] === tab && item.status === status)
    )
  const state = (tab: ReportTab) => ({
    pending: on(tab, "pending"),
    failed: on(tab, "failed"),
  })
  return {
    domains: state("domains"),
    handles: state("handles"),
    apps: state("apps"),
    chatbots: state("chatbots"),
  }
}
