"use client"

import { Download04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { getPack } from "@/lib/pack"

/** The pack's download, which takes some seconds to draw; or, while Stripe
 *  has not yet confirmed the payment, a wait that ends by itself. */
export default function PackDownload({
  id,
  name,
  waiting = false,
}: {
  id: string
  name: string
  waiting?: boolean
}) {
  const router = useRouter()
  const [state, setState] = useState<"idle" | "drawing" | "failed">("idle")
  const [late, setLate] = useState(false)

  useEffect(() => {
    if (!waiting) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries += 1
      if (tries === 30) setLate(true)
      const pack = await getPack(id).catch(() => null)
      if (pack && pack.status !== "pending") {
        window.clearInterval(timer)
        router.refresh()
      }
    }, 2000)
    return () => window.clearInterval(timer)
  }, [id, waiting, router])

  if (waiting) {
    return late ? (
      <p className="text-pretty">
        Stripe has not confirmed it yet. Some payment methods take longer; the
        email arrives the moment it does.
      </p>
    ) : (
      <p className="text-sm text-muted-foreground" role="status">
        Waiting for Stripe…
      </p>
    )
  }

  async function download() {
    setState("drawing")
    try {
      const response = await fetch(`/pack/${id}/download`)
      if (!response.ok) throw new Error(String(response.status))
      const link = document.createElement("a")
      link.href = URL.createObjectURL(await response.blob())
      link.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-brand-pack.zip`
      link.click()
      URL.revokeObjectURL(link.href)
      setState("idle")
    } catch {
      setState("failed")
    }
  }

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        className="max-sm:w-full"
        disabled={state === "drawing"}
        onClick={() => void download()}
      >
        <HugeiconsIcon icon={Download04Icon} data-icon="inline-start" />
        {state === "drawing" ? "Drawing your files…" : "Download the pack"}
      </Button>
      <p className="text-sm text-muted-foreground" role="status">
        {state === "drawing"
          ? "Every file is drawn for you now. This takes about fifteen seconds."
          : state === "failed"
            ? "The download did not finish. Try again; nothing is lost."
            : "One zip, about 2 MB."}
      </p>
    </div>
  )
}
