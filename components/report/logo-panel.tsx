"use client"

import { ShuffleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Wordmark, { useVariant } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"

/** The name as a logo, with one button to see it set another way. */
export default function LogoPanel({ name }: { name: string }) {
  const [variant, next] = useVariant(name)
  return (
    <section
      aria-label="Logo"
      className="grid gap-3 border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-6"
    >
      <Wordmark
        name={name}
        variant={variant}
        className="aspect-[5/2] w-full border sm:aspect-[3/1]"
      />
      <div className="space-y-2 sm:w-52">
        <p className="text-sm text-muted-foreground">
          A first idea of how {name} could look. Try as many as you like.
        </p>
        <Button variant="outline" size="lg" className="w-full" onClick={next}>
          <HugeiconsIcon icon={ShuffleIcon} data-icon="inline-start" />
          Try another look
        </Button>
      </div>
    </section>
  )
}
