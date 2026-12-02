"use client"

import { useState, useSyncExternalStore } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { REDITAB_LINE, REDITAB_URL } from "@/lib/reditab"

// Opens on every full page load of a public page. Moving between pages inside
// the site does not remount it, so it does not nag while someone browses.
export default function ReditabModal() {
  const [closed, setClosed] = useState(false)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const open = mounted && !closed

  return (
    <Dialog open={open} onOpenChange={(next) => setClosed(!next)}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-xl"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/reditab/cover.png"
          width={1920}
          height={1080}
          alt="Reditab says “I don’t know.” The words I don’t know are marked in yellow highlighter and red pen, above the Reditab logo."
          className="h-auto w-full border-b"
        />
        <div className="space-y-4 p-6">
          <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
            New from the makers of Unclaimed by AI
          </p>
          <DialogTitle className="text-3xl tracking-normal normal-case">
            Reditab
          </DialogTitle>
          <DialogDescription className="text-base">
            {REDITAB_LINE}
          </DialogDescription>
          <Button asChild size="lg" className="h-12 w-full">
            <a href={REDITAB_URL} target="_blank" rel="noopener">
              Visit Reditab
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
            </a>
          </Button>
          <DialogClose asChild>
            <Button variant="outline" size="lg" className="h-12 w-full">
              Not now
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
