"use client"

import EditLogoButton from "@/components/logo-editor/edit-button"
import Wordmark, { shownDesign } from "@/components/report/wordmark"
import { useEdit } from "@/lib/logo-edit"
import { logo, type Design } from "@/lib/wordmark"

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
  const shown = logo(name, shownDesign(design, useEdit(name)))
  return (
    // The logo's own background fills the space, however tall the answer is.
    <div
      className="relative flex min-h-full items-center justify-center"
      style={{ background: shown?.palette.bg }}
    >
      {/* Shorter on a phone or tablet, so the answer stays in view. */}
      <Wordmark
        name={name}
        design={design}
        aspect={2.4}
        className="lg:hidden"
      />
      <Wordmark
        name={name}
        design={design}
        aspect={4 / 3}
        className="hidden lg:block lg:max-h-[28rem]"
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
