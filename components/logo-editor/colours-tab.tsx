"use client"

import { Group } from "@/components/logo-editor/controls"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { PALETTES, contrast, type Design } from "@/lib/wordmark"

const COLOUR_LABEL = [
  ["bg", "Background"],
  ["ink", "Name"],
  ["accent", "Accent"],
] as const

/** Ready-made colour sets, or the person's own brand colours. */
export default function ColoursTab({
  draft,
  colours,
  set,
}: {
  draft: Design
  colours: { bg: string; ink: string; accent: string }
  set: (patch: Partial<Design>) => void
}) {
  const lowInk = contrast(colours.ink, colours.bg) < 4.5
  const lowAccent = contrast(colours.accent, colours.bg) < 2

  function setColour(which: "bg" | "ink" | "accent", value: string) {
    set({
      colors: {
        bg: colours.bg,
        ink: colours.ink,
        accent: colours.accent,
        ...draft.colors,
        [which]: value,
      },
    })
  }

  return (
    <TabsContent value="colours" className="mt-4 space-y-5">
      <Group title="Ready-made colours">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {PALETTES.map((one, index) => {
            const active = !draft.colors && draft.palette === index
            return (
              <button
                key={index}
                type="button"
                aria-label={`Colour set ${index + 1}`}
                aria-pressed={active}
                onClick={() => set({ palette: index, colors: undefined })}
                className={cn(
                  "relative flex aspect-square cursor-pointer flex-col items-center justify-center border font-heading text-lg font-semibold",
                  active && "ring-2 ring-primary ring-offset-2"
                )}
                style={{ background: one.bg, color: one.ink }}
              >
                Aa
                <span
                  className="absolute inset-x-0 bottom-0 h-1.5"
                  style={{ background: one.accent }}
                />
              </button>
            )
          })}
        </div>
      </Group>

      <Group title="Your brand colours">
        <div className="space-y-2">
          {COLOUR_LABEL.map(([which, label]) => (
            <div key={which} className="flex items-center gap-3">
              <Input
                type="color"
                aria-label={label}
                value={colours[which]}
                onChange={(event) => setColour(which, event.target.value)}
                className="h-9 w-14 cursor-pointer p-0.5"
              />
              <span className="w-24 text-sm">{label}</span>
              <Input
                aria-label={`${label} as a hex code`}
                value={colours[which].toUpperCase()}
                maxLength={7}
                onChange={(event) => {
                  const value = event.target.value.trim()
                  if (/^#[0-9a-fA-F]{6}$/.test(value)) setColour(which, value)
                }}
                className="w-28 font-mono"
              />
            </div>
          ))}
        </div>
        {lowInk ? (
          <p className="text-sm text-destructive">
            The name is hard to read on this background. Pick a lighter or
            darker colour for one of them.
          </p>
        ) : null}
        {lowAccent && !lowInk ? (
          <p className="text-sm text-muted-foreground">
            The accent is faint against the background, so parts of the mark may
            not stand out.
          </p>
        ) : null}
        {draft.colors ? (
          <Button variant="ghost" onClick={() => set({ colors: undefined })}>
            Back to the ready-made set
          </Button>
        ) : null}
      </Group>
    </TabsContent>
  )
}
