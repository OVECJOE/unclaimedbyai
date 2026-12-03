"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Loading03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { getLookups, startLookups, type NameLookup } from "@/lib/api"

const LABEL: Record<NameLookup["kind"], string> = {
  play: "Google Play",
  instagram: "Instagram",
  tiktok: "TikTok",
}

const names = (items: NameLookup[]) =>
  new Intl.ListFormat("en").format(items.map((item) => LABEL[item.kind]))

/** Opening a name asks the slower sites. Says which are still out, and
 *  reloads the report as each answer lands in it. */
export default function LiveLookups({ nameId }: { nameId: number }) {
  const router = useRouter()
  const [items, setItems] = useState<NameLookup[]>([])

  useEffect(() => {
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    let landed = 0
    async function follow(ask: typeof getLookups) {
      try {
        const next = (await ask(nameId)).items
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

  const pending = items.filter((item) => item.status === "pending")
  const failed = items.filter((item) => item.status === "failed")
  if (!pending.length && !failed.length) return null

  return (
    <div
      role="status"
      className="space-y-1 border bg-card px-4 py-3 text-sm text-muted-foreground"
    >
      {pending.length ? (
        <p className="flex items-center gap-2">
          <HugeiconsIcon
            icon={Loading03Icon}
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin"
          />
          Checking {names(pending)}.
          {pending.some((item) => item.kind === "tiktok")
            ? " TikTok can take a minute or two."
            : ""}
        </p>
      ) : null}
      {failed.length ? (
        <p>
          We couldn’t check {names(failed)} this time. Reload the page to try
          again.
        </p>
      ) : null}
    </div>
  )
}
