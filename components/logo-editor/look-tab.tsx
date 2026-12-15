"use client"

import { useMemo } from "react"
import { Group, Option } from "@/components/logo-editor/controls"
import { Drawing } from "@/components/report/wordmark"
import { TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  CASES,
  CRAFTS,
  FONT_KEYS,
  FRAMES,
  LAYOUTS,
  SYMBOL_IDS,
  compose,
  drawConcept,
  logo,
  seedFor,
  type Case,
  type Composed,
  type Craft,
  type Design,
  type Frame,
  type Layout,
} from "@/lib/wordmark"

const LAYOUT_LABEL: Record<Layout, string> = {
  inline: "Symbol beside the name",
  stacked: "Symbol above the name",
  end: "Symbol after the name",
  badge: "Name on a badge",
  plain: "Name only",
  letter: "Symbol as a letter",
}
const FRAME_LABEL: Record<Frame, string> = {
  none: "Rounded square",
  circle: "Circle",
  squircle: "Squircle",
  hex: "Hexagon",
  diamond: "Diamond",
}
const CRAFT_LABEL: Record<Craft, string> = {
  dot: "Symbol as the dot",
  letter: "Symbol as a letter",
  tint: "One letter in the accent",
  none: "None",
}

const sample = (c: Case, name: string) =>
  c === "upper"
    ? name.toUpperCase()
    : c === "title"
      ? name[0].toUpperCase() + name.slice(1).toLowerCase()
      : name.toLowerCase()

/** Symbol, typeface, layout, letters, detail and icon shape. */
export default function LookTab({
  name,
  draft,
  set,
}: {
  name: string
  draft: Design
  set: (patch: Partial<Design>) => void
}) {
  const drawn = !!draft.art
  const nameOnly = draft.layout === "plain" || !draft.layout
  const seed = seedFor(name)
  const symbols = useMemo(
    () =>
      SYMBOL_IDS.map((id) => ({
        id,
        drawing: {
          viewBox: [0, 0, 100, 100],
          els: drawConcept(id, seed) ?? [],
          palette: { bg: "#FFFFFF", ink: "#1B1530", accent: "#6D3BE8" },
        } as Composed,
      })),
    [seed]
  )
  const fonts = useMemo(
    () =>
      FONT_KEYS.map((font) => ({
        font,
        drawing: compose(
          logo(name, 0, {
            symbol: draft.symbol,
            font,
            palette: 12,
            layout: "plain",
            case: draft.case,
            frame: "none",
            craft: "none",
          }),
          "wide",
          3
        ),
      })),
    [name, draft.symbol, draft.case]
  )

  return (
    <TabsContent value="style" className="mt-4 space-y-5">
      {drawn ? (
        <p className="text-sm text-muted-foreground">
          This logo has a drawn symbol, so the symbol stays. You can still
          change everything around it.
        </p>
      ) : (
        <Group title="Symbol">
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-8">
            {symbols.map(({ id, drawing }) => (
              <button
                key={id}
                type="button"
                aria-label={`Symbol ${id}`}
                aria-pressed={draft.symbol === id}
                onClick={() => set({ symbol: id })}
                className={cn(
                  "cursor-pointer border bg-background p-1.5 hover:border-primary",
                  draft.symbol === id && "border-primary ring-2 ring-primary"
                )}
              >
                <Drawing drawing={drawing} label="" />
              </button>
            ))}
          </div>
        </Group>
      )}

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
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LAYOUTS.filter((one) => !(drawn && one === "letter")).map((one) => (
            <Option
              key={one}
              active={(draft.layout ?? "plain") === one}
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

      {!drawn && nameOnly ? (
        <Group title="Detail on the name">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CRAFTS.map((one) => (
              <Option
                key={one}
                active={(draft.craft ?? "none") === one}
                onClick={() => set({ craft: one })}
              >
                {CRAFT_LABEL[one]}
              </Option>
            ))}
          </div>
        </Group>
      ) : null}

      <Group title="Icon shape">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {FRAMES.map((one) => (
            <Option
              key={one}
              active={(draft.frame ?? "none") === one}
              onClick={() => set({ frame: one })}
            >
              {FRAME_LABEL[one]}
            </Option>
          ))}
        </div>
      </Group>
    </TabsContent>
  )
}
