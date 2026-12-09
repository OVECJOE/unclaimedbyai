"use client"

import { useEffect, useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const KEY = "uba-court-new-seen"
const EVENT = "uba-court-new-seen"

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  return () => window.removeEventListener(EVENT, onChange)
}

const seen = () => window.localStorage.getItem(KEY) === "1"

/**
 * A "New" flag for the Idea Court link. It shows until the court has
 * been opened once, then stays away for good. The server render and the
 * first client render both say "seen", so there is no hydration flash.
 */
export default function NewBadge({
  href,
  className,
}: {
  href: string
  className?: string
}) {
  const pathname = usePathname()
  const isSeen = useSyncExternalStore(subscribe, seen, () => true)
  const inside = pathname === href || pathname.startsWith(`${href}/`)

  useEffect(() => {
    if (!inside || seen()) return
    window.localStorage.setItem(KEY, "1")
    window.dispatchEvent(new Event(EVENT))
  }, [inside])

  if (isSeen) return null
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
