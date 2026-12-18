"use client"

import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { fillPrompter } from "@/components/app/prompter"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Runs this idea for real: it goes into the hero's box and is sent from
 * there, so it takes the same path as an idea typed by hand (the human
 * check, the email ask for a visitor, the names for an account).
 */
export default function TryIdeaButton({
  idea,
  className,
}: {
  idea: string
  className?: string
}) {
  return (
    <Button
      type="button"
      size="lg"
      className={cn("max-sm:w-full", className)}
      onClick={() => fillPrompter({ value: idea, mode: "idea", submit: true })}
    >
      Try it
      <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
    </Button>
  )
}
