"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { slugToName } from "@/lib/utils"

/** A report address for a name nobody has checked: offer to check it. */
export default function UnknownName() {
  const slug = usePathname().split("/").filter(Boolean).at(-1) ?? ""
  const name = slugToName(slug)

  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-prose space-y-5 border bg-card p-8 text-center sm:p-10">
        <h1 className="font-heading text-4xl text-balance break-words">
          Nobody has checked &ldquo;{name}&rdquo; yet
        </h1>
        <p className="text-muted-foreground">
          Run the first check and see its website addresses, social usernames,
          apps and what chatbots think it means. It is free.
        </p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button asChild size="lg">
            <Link href={`/check/${slug}`}>Check this name</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Check a different name</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
