"use client"

import Wordmark, { useVariant } from "@/components/report/wordmark"
import type { Design } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

/** A name's own icon, drawn on the page: no picture is fetched. It follows
 *  the look chosen for the name in its report. */
export default function NameIcon({
  name,
  design,
  className,
}: {
  name: string
  design?: Design | null
  className?: string
}) {
  const [variant] = useVariant(name)
  return (
    <span className={cn("block size-6 shrink-0", className)}>
      <Wordmark name={name} variant={variant} design={design} kind="icon" />
    </span>
  )
}
