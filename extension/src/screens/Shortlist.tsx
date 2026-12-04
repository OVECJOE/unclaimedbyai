import { useEffect, useState } from "react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { compareHref, dropName, LIMIT, shortlist } from "../lists"
import { navigate } from "../router"

/** What has been saved while browsing, ready to compare. */
export default function Shortlist() {
  const [names, setNames] = useState<string[]>([])
  const [picked, setPicked] = useState<string[]>([])

  useEffect(() => {
    const load = () => void shortlist().then(setNames)
    load()
    const changed = (_: unknown, area: string) => area === "local" && load()
    chrome.storage.onChanged.addListener(changed)
    return () => chrome.storage.onChanged.removeListener(changed)
  }, [])

  if (!names.length) return null
  const chosen = picked.filter((name) => names.includes(name))

  return (
    <div className="space-y-2 border bg-background/90 p-3">
      <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Your shortlist
      </h2>
      <ul className="max-h-60 divide-y overflow-y-auto">
        {names.map((name) => (
          <li key={name} className="flex items-center gap-3 py-2">
            <label className="flex min-w-0 flex-1 items-center gap-3">
              <Checkbox
                checked={chosen.includes(name)}
                disabled={!chosen.includes(name) && chosen.length >= LIMIT}
                onCheckedChange={(on) =>
                  setPicked(
                    on === true
                      ? [...chosen, name]
                      : chosen.filter((item) => item !== name)
                  )
                }
              />
              <span className="truncate">{name}</span>
            </label>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${name}`}
              onClick={() => void dropName(name)}
            >
              <HugeiconsIcon icon={Cancel01Icon} />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        className="w-full"
        disabled={chosen.length === 0}
        onClick={() => navigate(compareHref(chosen))}
      >
        {chosen.length > 1 ? `Compare ${chosen.length} names` : "Check"}
      </Button>
    </div>
  )
}
