"use client"

import { Download01Icon, ShuffleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Wordmark, { useVariant } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { compose, logo, toSvg, type Design } from "@/lib/wordmark"

function save(name: string, variant: number, design?: Design | null) {
  const svg = toSvg(compose(logo(name, variant, design), "wide"))
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  link.download = `${name.toLowerCase()}-logo.svg`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** The name as a logo: the main lockup, the same on the other background,
 *  and as an app icon. One button tries another look. */
export default function LogoPanel({
  name,
  design,
}: {
  name: string
  design?: Design | null
}) {
  const [variant, next] = useVariant(name)
  return (
    <section aria-label="Logo" className="space-y-3 border bg-card p-3 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          A first idea of how {name} could look.
        </p>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button variant="outline" className="flex-1" onClick={next}>
            <HugeiconsIcon icon={ShuffleIcon} data-icon="inline-start" />
            Try another look
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => save(name, variant, design)}
          >
            <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
            Download
          </Button>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Wordmark
          name={name}
          variant={variant}
          design={design}
          aspect={4 / 3}
          className="rounded-2xl"
        />
        <Wordmark
          name={name}
          variant={variant}
          design={design}
          kind="reversed"
          aspect={4 / 3}
          className="rounded-2xl border"
        />
        <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border bg-muted">
          <Wordmark
            name={name}
            variant={variant}
            design={design}
            kind="icon"
            className="w-1/3"
          />
        </div>
      </div>
    </section>
  )
}
