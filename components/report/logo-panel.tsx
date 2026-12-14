"use client"

import {
  Download01Icon,
  Loading03Icon,
  PaintBrush01Icon,
  Share08Icon,
  ShuffleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import Wordmark, { useVariant } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { drawLogo, shareSheet, unshareSheet } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { buildKit } from "@/lib/logo-kit"
import type { Design } from "@/lib/wordmark"

async function save(name: string, variant: number, design?: Design | null) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(await buildKit(name, variant, design))
  link.download = `${name.toLowerCase()}-brand-kit.zip`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** The name as a logo: the main lockup, the same on the other background,
 *  and as an app icon. One button tries another look. */
export default function LogoPanel({
  name,
  nameId,
  design,
  canDraw = false,
}: {
  name: string
  nameId?: number
  design?: Design | null
  /** True when the person is signed in and may ask for a drawing. */
  canDraw?: boolean
}) {
  const [variant, next] = useVariant(name)
  const router = useRouter()
  const [drawing, setDrawing] = useState(false)
  const drawn = !!design?.art

  async function share() {
    if (!nameId) return
    try {
      const { slug } = await shareSheet(nameId, variant)
      const url = `${window.location.origin}/brand/${slug}`
      await navigator.clipboard.writeText(url).catch(() => undefined)
      toast.success(
        "Link to the brand sheet copied. Anyone with it can see it.",
        {
          action: {
            label: "Stop sharing",
            onClick: () =>
              void unshareSheet(nameId).then(() =>
                toast("Not shared any more.")
              ),
          },
        }
      )
    } catch (error) {
      toastApiError(error, "Could not make the link. Try again.")
    }
  }

  async function draw() {
    if (!nameId) return
    setDrawing(true)
    try {
      const made = await drawLogo(nameId, drawn)
      toast.success(
        made.free_left > 0
          ? `Drawn. ${made.free_left} free ${made.free_left === 1 ? "drawing" : "drawings"} left this month.`
          : `Drawn. You have ${made.credits} ${made.credits === 1 ? "credit" : "credits"} left.`
      )
      router.refresh()
    } catch (error) {
      toastApiError(error, "Could not draw the logo. Try again.")
    } finally {
      setDrawing(false)
    }
  }
  return (
    <section aria-label="Logo" className="space-y-3 border bg-card p-3 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          A first idea of how {name} could look.
        </p>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button variant="outline" className="min-w-fit flex-1" onClick={next}>
            <HugeiconsIcon icon={ShuffleIcon} data-icon="inline-start" />
            Try another look
          </Button>
          {canDraw && nameId ? (
            <Button
              variant="outline"
              className="min-w-fit flex-1"
              disabled={drawing}
              title="Free drawings each month, then 1 credit each. A failed drawing costs nothing."
              onClick={() => void draw()}
            >
              <HugeiconsIcon
                icon={drawing ? Loading03Icon : PaintBrush01Icon}
                data-icon="inline-start"
                className={drawing ? "animate-spin" : undefined}
              />
              {drawing
                ? "Drawing…"
                : drawn
                  ? "Draw another"
                  : "Draw an original logo"}
            </Button>
          ) : null}
          {canDraw && nameId ? (
            <Button
              variant="outline"
              className="min-w-fit flex-1"
              onClick={() => void share()}
            >
              <HugeiconsIcon icon={Share08Icon} data-icon="inline-start" />
              Share brand sheet
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="min-w-fit flex-1"
            onClick={() => save(name, variant, design)}
          >
            <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
            Download kit
          </Button>
        </div>
      </div>
      {/* Three views the big logo above is not: on the other background,
          stacked for square spaces, and as an app icon. */}
      <div className="grid gap-2 sm:grid-cols-3">
        <Wordmark
          name={name}
          variant={variant}
          design={design}
          kind="reversed"
          aspect={4 / 3}
          className="rounded-2xl border"
        />
        <Wordmark
          name={name}
          variant={variant}
          design={design}
          kind="compact"
          aspect={4 / 3}
          className="rounded-2xl border"
        />
        <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border bg-muted">
          <Wordmark
            name={name}
            variant={variant}
            design={design}
            kind="icon"
            className="w-2/5"
          />
        </div>
      </div>
    </section>
  )
}
