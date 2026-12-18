"use client"

import { useMemo } from "react"
import { Group, Option } from "@/components/logo-editor/controls"
import { Drawing } from "@/components/report/wordmark"
import { TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  CASES,
  FONT_KEYS,
  LAYOUTS,
  compose,
  logo,
  type Case,
  type Design,
  type Layout,
} from "@/lib/wordmark"

const LAYOUT_LABEL: Record<Layout, string> = {
  inline: "Mark beside the name",
  stacked: "Mark above the name",
}

const sample = (c: Case, name: string) =>
  c === "upper"
    ? name.toUpperCase()
    : c === "title"
      ? name[0].toUpperCase() + name.slice(1).toLowerCase()
      : name.toLowerCase()

/** How the name is set beside its drawn mark: typeface, layout, letters. */
export default function LookTab({
  name,
  draft,
  set,
}: {
  name: string
  draft: Design
  set: (patch: Partial<Design>) => void
}) {
  const fonts = useMemo(
    () =>
      FONT_KEYS.flatMap((font) => {
        const full = logo(name, { ...draft, font, layout: "inline" })
        return full ? [{ font, drawing: compose(full, "wide", 3) }] : []
      }),
    [name, draft]
  )

  return (
    <TabsContent value="style" className="mt-4 space-y-5">
      <Group title="Typeface">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {fonts.map(({ font, drawing }) => (
            <button
              key={font}
              type="button"
              aria-label={`Typeface ${font}`}
              aria-pressed={draft.font === font}
              onClick={() => set({ font })}
              className={cn(
                "cursor-pointer border bg-background p-1 hover:border-primary",
                draft.font === font && "border-primary ring-2 ring-primary"
              )}
            >
              <Drawing drawing={drawing} label="" />
            </button>
          ))}
        </div>
      </Group>

      <Group title="Layout">
        <div className="grid grid-cols-2 gap-2">
          {LAYOUTS.map((one) => (
            <Option
              key={one}
              active={(draft.layout ?? "inline") === one}
              onClick={() => set({ layout: one })}
            >
              {LAYOUT_LABEL[one]}
            </Option>
          ))}
        </div>
      </Group>

      <Group title="Letters">
        <div className="grid grid-cols-3 gap-2">
          {CASES.map((one) => (
            <Option
              key={one}
              active={(draft.case ?? "lower") === one}
              onClick={() => set({ case: one })}
            >
              {sample(one, name)}
            </Option>
          ))}
        </div>
      </Group>
    </TabsContent>
  )
}
