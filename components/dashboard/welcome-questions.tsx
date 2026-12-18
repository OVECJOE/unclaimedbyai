"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Choices, SOURCES, toggled, USES } from "@/components/welcome/choices"
import { saveOnboarding } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { useLocalList } from "@/lib/use-local-list"

/** The welcome screen's questions, for someone who signed up from their
 *  names and went straight back to them. Gone once answered or put off. */
export default function WelcomeQuestions({ name }: { name: string }) {
  const router = useRouter()
  const [hidden, setHidden] = useLocalList("uba-welcome-questions-hidden")
  const [source, setSource] = useState<string | null>(null)
  const [uses, setUses] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  if (hidden.length) return null

  async function save() {
    if (!source || !uses.length || saving) return
    setSaving(true)
    try {
      await saveOnboarding({ display_name: name, heard_from: source, uses })
      toast.success("Thank you")
      router.refresh()
    } catch (error) {
      setSaving(false)
      toastApiError(error, "That didn't save. Try again.")
    }
  }

  return (
    <section
      aria-label="Two questions about you"
      className="space-y-6 border bg-card p-5"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Choices
          legend="How did you find us?"
          options={SOURCES}
          picked={source ? [source] : []}
          onPick={setSource}
        />
        <Choices
          legend="What are you here to do?"
          options={USES}
          picked={uses}
          onPick={(value) => setUses((current) => toggled(current, value))}
        />
      </div>
      <div className="flex gap-2 max-sm:*:flex-1">
        <Button
          disabled={!source || !uses.length || saving}
          onClick={() => void save()}
        >
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button variant="outline" onClick={() => setHidden(["yes"])}>
          Not now
        </Button>
      </div>
    </section>
  )
}
