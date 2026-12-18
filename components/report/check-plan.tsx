"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ChipGroup } from "@/components/dashboard/watch-button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { getCheckPlan, setCheckPlan, type CheckPlan } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { LINK_ONLY } from "@/lib/platforms"

const TLDS =
  "com ai io co net org dev app xyz me so sh gg tv fm to site online store tech".split(
    " "
  )
const CHECKED =
  "github x instagram tiktok youtube reddit pinterest threads telegram telegrambot twitch dribbble".split(
    " "
  )
const isLink = (platform: string) => LINK_ONLY.includes(platform)

const SWITCHES = [
  ["apps", "App Store and Google Play"],
  ["chatbots", "What chatbots think"],
] as const

const toggle = (list: string[], value: string) =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value]

/** What the next check on this search's names will look at. Picked from the
 *  idea, and the person's to change. Loaded only when opened. */
export default function CheckPlanEditor({ searchId }: { searchId: number }) {
  const [plan, setPlan] = useState<CheckPlan | null>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function show() {
    setOpen(true)
    if (plan) return
    try {
      setPlan(await getCheckPlan(searchId))
    } catch (error) {
      setOpen(false)
      toastApiError(error, "Could not load the list. Try again.")
    }
  }

  async function save() {
    if (!plan) return
    setBusy(true)
    try {
      setPlan(await setCheckPlan(searchId, plan))
      setOpen(false)
      toast.success("Saved. The next check uses this.")
    } catch (error) {
      toastApiError(error, "Could not save. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Accordion
      type="single"
      collapsible
      value={open ? "plan" : ""}
      onValueChange={(value) => (value ? void show() : setOpen(false))}
    >
      <AccordionItem value="plan" className="border-b-0">
        <AccordionTrigger className="items-center py-2 text-sm font-medium">
          What gets checked
        </AccordionTrigger>
        {/* The plan arrives after the panel opens: size to the content, not to the
            height measured while it was loading. */}
        <AccordionContent className="h-auto">
          {plan ? (
            <div className="space-y-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Picked for your idea. .com is always checked.
              </p>
              <ChipGroup
                label="Domains"
                unit="tld"
                options={TLDS}
                selected={plan.tlds}
                max={TLDS.length}
                onToggle={(value) =>
                  value === "com" ||
                  setPlan({ ...plan, tlds: toggle(plan.tlds, value) })
                }
              />
              <ChipGroup
                label="Usernames"
                unit="handle"
                options={CHECKED}
                selected={plan.platforms.filter((one) => !isLink(one))}
                max={CHECKED.length}
                onToggle={(value) =>
                  setPlan({ ...plan, platforms: toggle(plan.platforms, value) })
                }
              />
              <ChipGroup
                label="Links to check yourself"
                unit="handle"
                options={LINK_ONLY}
                selected={plan.platforms.filter(isLink)}
                max={LINK_ONLY.length}
                onToggle={(value) =>
                  setPlan({ ...plan, platforms: toggle(plan.platforms, value) })
                }
              />
              <p className="text-sm text-muted-foreground">
                These sites do not let us look, so the report gives you the link
                to the page. They do not change the score.
              </p>
              {SWITCHES.map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  {label}
                  <Switch
                    checked={plan[key]}
                    onCheckedChange={(on) => setPlan({ ...plan, [key]: on })}
                  />
                </label>
              ))}
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setOpen(false)}
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  disabled={busy || plan.platforms.length === 0}
                  onClick={() => void save()}
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <p role="status" className="py-2 text-sm text-muted-foreground">
              Picking checks for your idea…
            </p>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
