"use client"

import EditLogoButton from "@/components/logo-editor/edit-button"
import Wordmark from "@/components/report/wordmark"
import type { Design } from "@/lib/wordmark"

/** The name's logo, large, as the first thing on its report. It follows the
 *  person's own edits, when they have made some. */
export default function HeroLogo({
  name,
  design,
  nameId,
}: {
  name: string
  design?: Design | null
  nameId?: number
}) {
  return (
    <div className="relative flex min-h-full items-center justify-center">
      {/* Shorter on a phone or tablet, so the answer stays in view. */}
      <Wordmark
        name={name}
        design={design}
        aspect={2.4}
        className="rounded-2xl lg:hidden"
      />
      <Wordmark
        name={name}
        design={design}
        aspect={4 / 3}
        className="hidden rounded-2xl lg:block lg:max-h-[28rem]"
      />
      <EditLogoButton
        name={name}
        design={design}
        nameId={nameId}
        className="top-3 right-3"
      />
    </div>
  )
}
