"use client"

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useMemo, useState } from "react"
import { part } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  restyle,
  seedFor,
  type Composed,
  type Design,
  type El,
  type ShapeEdit,
} from "@/lib/wordmark"
import { drawConcept } from "@/lib/wordmark"

/** The symbol as separate shapes. Pick one, then recolour it, hide it or move
 *  it, without touching the rest. */
export default function ShapePad({
  name,
  draft,
  colours,
  onChange,
}: {
  name: string
  draft: Design
  colours: { bg: string; ink: string; accent: string }
  onChange: (shapes: ShapeEdit[] | undefined) => void
}) {
  const base = useMemo<El[]>(
    () => drawConcept(draft.symbol, seedFor(name)) ?? [],
    [draft.symbol, name]
  )
  const edits = useMemo(() => draft.shapes ?? [], [draft.shapes])
  const [at, setAt] = useState(0)
  const index = Math.min(at, Math.max(0, base.length - 1))
  const current = edits.find((e) => e.i === index)

  const shown = useMemo(() => restyle(base, edits), [base, edits])
  // `restyle` drops hidden shapes, so keep the numbering of what remains.
  const kept = base
    .map((_, i) => i)
    .filter((i) => !edits.find((e) => e.i === i)?.hide)
  const drawing: Composed = {
    viewBox: [-10, -10, 120, 120],
    els: [],
    palette: { ...colours, glyph: colours.ink },
  }

  function patch(change: Partial<ShapeEdit>) {
    const rest = edits.filter((e) => e.i !== index)
    const next = { ...(current ?? { i: index }), ...change }
    const empty = !next.hide && !next.color && !next.dx && !next.dy
    onChange(empty && !rest.length ? undefined : empty ? rest : [...rest, next])
  }

  const step = 2
  const move = (dx: number, dy: number) =>
    patch({
      dx: Math.max(-50, Math.min(50, (current?.dx ?? 0) + dx)),
      dy: Math.max(-50, Math.min(50, (current?.dy ?? 0) + dy)),
    })

  if (!base.length) {
    return (
      <p className="text-sm text-muted-foreground">
        This logo&apos;s symbol is a drawing, so its shapes can&apos;t be edited
        one by one. Pixels and colours still work.
      </p>
    )
  }

  const swatches = [
    ["ink", "Name colour", colours.ink],
    ["accent", "Accent", colours.accent],
    ["bg", "Background", colours.bg],
  ] as const

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="space-y-2">
        <svg
          viewBox="-10 -10 120 120"
          role="img"
          aria-label={`The ${name} symbol, shape by shape`}
          className="mx-auto block aspect-square w-full max-w-[28rem] border"
          style={{ background: colours.bg }}
        >
          {shown.map((el, k) => (
            <g
              key={kept[k]}
              onClick={() => setAt(kept[k])}
              className="cursor-pointer"
              pointerEvents="all"
            >
              {part(el, drawing, kept[k])}
            </g>
          ))}
        </svg>
        <div className="mx-auto flex max-w-[28rem] flex-wrap gap-1.5">
          {base.map((_, i) => {
            const hidden = edits.find((e) => e.i === i)?.hide
            return (
              <Button
                key={i}
                size="sm"
                variant={i === index ? "default" : "outline"}
                aria-pressed={i === index}
                onClick={() => setAt(i)}
                className={cn(hidden && "line-through")}
              >
                Shape {i + 1}
              </Button>
            )
          })}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Shape {index + 1} of {base.length}. Pick a shape, then change only
          that one.
        </p>
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Colour
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {swatches.map(([id, label, hex]) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={current?.color === hex}
                onClick={() => patch({ color: hex })}
                className={cn(
                  "size-8 cursor-pointer border",
                  current?.color === hex && "ring-2 ring-primary ring-offset-2"
                )}
                style={{ background: hex }}
              />
            ))}
            <Input
              type="color"
              aria-label="Any colour for this shape"
              value={current?.color ?? colours.ink}
              onChange={(event) => patch({ color: event.target.value })}
              className="h-8 w-12 cursor-pointer p-0.5"
            />
          </div>
          {current?.color ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => patch({ color: undefined })}
            >
              Use the logo colours again
            </Button>
          ) : null}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Move
          </p>
          <div className="grid grid-cols-4 gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Move shape left"
              onClick={() => move(-step, 0)}
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Move shape up"
              onClick={() => move(0, -step)}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Move shape down"
              onClick={() => move(0, step)}
            >
              <HugeiconsIcon icon={ArrowDown01Icon} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Move shape right"
              onClick={() => move(step, 0)}
            >
              <HugeiconsIcon icon={ArrowRight01Icon} />
            </Button>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => patch({ hide: !current?.hide })}
        >
          <HugeiconsIcon
            icon={current?.hide ? ViewIcon : ViewOffIcon}
            data-icon="inline-start"
          />
          {current?.hide ? "Show this shape" : "Hide this shape"}
        </Button>
        <Button
          variant="ghost"
          className="w-full"
          disabled={!edits.length}
          onClick={() => onChange(undefined)}
        >
          Undo every shape change
        </Button>
      </div>
    </div>
  )
}
