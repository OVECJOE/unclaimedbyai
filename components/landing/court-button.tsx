"use client"

import { choosePrompterTrack } from "@/components/app/prompter"
import { Button } from "@/components/ui/button"

/** Opens the hero's "Doubt it?" door: the hearing a visitor gets free. */
export default function CourtButton() {
  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="max-sm:w-full"
      onClick={() => {
        choosePrompterTrack("court")
        document
          .getElementById("prompt")
          ?.scrollIntoView({ behavior: "smooth", block: "center" })
        document.getElementById("prompt")?.focus({ preventScroll: true })
      }}
    >
      Put an idea on trial
    </Button>
  )
}
