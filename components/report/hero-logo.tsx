"use client"

import Wordmark, { useVariant } from "@/components/report/wordmark"
import type { Design } from "@/lib/wordmark"

/** The name's logo, large, as the first thing on its report. It follows the
 *  look chosen in the logo panel below. */
export default function HeroLogo({
  name,
  design,
}: {
  name: string
  design?: Design | null
}) {
  const [variant] = useVariant(name)
  return (
    <div className="flex min-h-full items-center justify-center">
      {/* Shorter on a phone or tablet, so the answer stays in view. */}
      <Wordmark
        name={name}
        variant={variant}
        design={design}
        aspect={2.4}
        className="rounded-2xl lg:hidden"
      />
      <Wordmark
        name={name}
        variant={variant}
        design={design}
        aspect={4 / 3}
        className="hidden rounded-2xl lg:block lg:max-h-[28rem]"
      />
    </div>
  )
}
