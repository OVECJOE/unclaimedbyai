"use client"

import { useSyncExternalStore } from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/** The last day the Idea Court is flagged as new: 30 days from 9 December 2026. */
const UNTIL = Date.UTC(2027, 0, 8)

/** A "New" flag for the Idea Court link. It shows for everyone until the
 *  date above, then goes away by itself. */
export default function NewBadge({ className }: { className?: string }) {
  const current = useSyncExternalStore(
    () => () => {},
    () => Date.now() < UNTIL,
    () => true
  )
  if (!current) return null
  return (
    <Badge
      className={cn(
        "bg-primary px-1.5 py-0.5 text-[0.5625rem] leading-none text-primary-foreground",
        className
      )}
    >
      New
    </Badge>
  )
}
