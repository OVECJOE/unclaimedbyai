"use client"

import Wordmark, { useVariant } from "@/components/report/wordmark"
import { cn } from "@/lib/utils"

/** A name's own icon, drawn on the page: no picture is fetched. It follows
 *  the look chosen for the name in its report. */
export default function NameIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const [variant] = useVariant(name)
  return (
    <span className={cn("block size-6 shrink-0", className)}>
      <Wordmark name={name} variant={variant} kind="icon" />
    </span>
  )
}
