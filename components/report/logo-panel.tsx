"use client"

import {
  Download01Icon,
  Loading03Icon,
  PaintBrush01Icon,
  Share08Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import EditLogoButton from "@/components/logo-editor/edit-button"
import ShortageDialog from "@/components/dashboard/shortage-dialog"
import Wordmark, { shownDesign } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { ApiError, drawLogo, shareSheet, unshareSheet } from "@/lib/api"
import { drawnLine } from "@/lib/site"
import { toastApiError } from "@/lib/api-errors"
import { buildKit } from "@/lib/logo-kit"
import { useEdit } from "@/lib/logo-edit"
import type { Design } from "@/lib/wordmark"

async function save(name: string, design: Design | null) {
  if (!design) return
  const link = document.createElement("a")
  link.href = URL.createObjectURL(await buildKit(name, design))
  link.download = `${name.toLowerCase()}-brand-kit.zip`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** The name as a logo: the main lockup, the same on the other background,
 *  and as an app icon. */
export default function LogoPanel({
  name,
  nameId,
  design,
  canDraw = false,
  coming = false,
}: {
  name: string
  nameId?: number
  design?: Design | null
  /** True when the person is signed in and may ask for a drawing. */
  canDraw?: boolean
  /** Checked moments ago: its free logo is being drawn. */
  coming?: boolean
}) {
  const router = useRouter()
  const edited = useEdit(name)
  const [drawing, setDrawing] = useState(false)
  const [short, setShort] = useState(false)
  const drawn = !!design?.art
  const [waiting, setWaiting] = useState(coming && !drawn)

  // The check is done before its logo is: look again until it is here, and
  // offer to draw one only when it has not come.
  useEffect(() => {
    if (!waiting || drawn) return
    let tries = 0
    const timer = window.setInterval(() => {
      tries += 1
      if (tries > 30) setWaiting(false)
      else router.refresh()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [waiting, drawn, router])

  async function share() {
    if (!nameId) return
    try {
      const { slug } = await shareSheet(nameId)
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
      toast.success(drawnLine(made.free_left, made.credits))
      router.refresh()
    } catch (error) {
      if (error instanceof ApiError && error.status === 402) setShort(true)
      else toastApiError(error, "Could not draw the logo. Try again.")
    } finally {
      setDrawing(false)
    }
  }
  return (
    <section aria-label="Logo" className="space-y-3 border bg-card p-3 sm:p-6">
      <ShortageDialog open={short} kind="logos" onOpenChange={setShort} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {drawn
            ? `A first idea of how ${name} could look.`
            : waiting
              ? `Drawing a logo for ${name}. This takes up to a minute.`
              : `${name} has no logo yet. Draw one to see it here.`}
        </p>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {canDraw && nameId && (drawn || !waiting) ? (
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
          {canDraw && nameId && drawn ? (
            <Button
              variant="outline"
              className="min-w-fit flex-1"
              onClick={() => void share()}
            >
              <HugeiconsIcon icon={Share08Icon} data-icon="inline-start" />
              Share brand sheet
            </Button>
          ) : null}
          {!drawn ? null : canDraw ? (
            <Button
              variant="outline"
              className="min-w-fit flex-1"
              onClick={() => save(name, shownDesign(design, edited))}
            >
              <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
              Download kit
            </Button>
          ) : (
            <Button asChild variant="outline" className="min-w-fit flex-1">
              <Link href="/auth">
                <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
                Sign up free for the full kit
              </Link>
            </Button>
          )}
        </div>
      </div>
      {/* Three views the big logo above is not: on the other background,
          stacked for square spaces, and as an app icon. */}
      {drawn ? (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="relative">
            <Wordmark
              name={name}
              design={design}
              kind="reversed"
              aspect={4 / 3}
              className="border"
            />
            <EditLogoButton
              name={name}
              design={design}
              nameId={nameId}
              label="Edit logo on the other background"
              compact
              className="right-2 bottom-2"
            />
          </div>
          <div className="relative">
            <Wordmark
              name={name}
              design={design}
              kind="compact"
              aspect={4 / 3}
              className="border"
            />
            <EditLogoButton
              name={name}
              design={design}
              nameId={nameId}
              label="Edit stacked logo"
              compact
              className="right-2 bottom-2"
            />
          </div>
          <div className="relative flex aspect-[4/3] items-center justify-center border bg-muted">
            <Wordmark
              name={name}
              design={design}
              kind="icon"
              className="w-2/5"
            />
            <EditLogoButton
              name={name}
              design={design}
              nameId={nameId}
              tab="pixels"
              label="Edit icon"
              compact
              className="right-2 bottom-2"
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
