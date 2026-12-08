"use client"

// Previous and next name for wide screens, with the arrow keys. Phones
// have their own bar at the foot of the page.
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"

type Step = { name: string; href: string } | null

export default function NameStepper({
  previous,
  next,
}: {
  previous: Step
  next: Step
}) {
  const router = useRouter()
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        /input|textarea|select/i.test(target.tagName) ||
        target.isContentEditable
      ) {
        return
      }
      if (event.key === "ArrowLeft" && previous) router.push(previous.href)
      if (event.key === "ArrowRight" && next) router.push(next.href)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [previous, next, router])

  if (!previous && !next) return null
  return (
    <div className="hidden items-center gap-2 text-xs lg:flex">
      {previous ? (
        <Link
          href={previous.href}
          className="flex items-center gap-1 border px-2.5 py-1.5 hover:text-primary"
          aria-label={`Previous name, ${previous.name}`}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
          <span className="max-w-32 truncate">{previous.name}</span>
        </Link>
      ) : null}
      {next ? (
        <Link
          href={next.href}
          className="flex items-center gap-1 border px-2.5 py-1.5 hover:text-primary"
          aria-label={`Next name, ${next.name}`}
        >
          <span className="max-w-32 truncate">{next.name}</span>
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
        </Link>
      ) : null}
      <span className="text-muted-foreground">or use the arrow keys</span>
    </div>
  )
}
