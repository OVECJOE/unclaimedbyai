"use client"

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Delete02Icon,
  EraserIcon,
  PaintBrush01Icon,
  Redo02Icon,
  Undo02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  TOOLS,
  type Box,
  type Tool,
} from "@/components/logo-editor/pixel-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The pixel pad's side panel: tools, brush, colours, undo, and what to do
 *  with a selected group of pixels. */
export default function PixelTools({
  tool,
  setTool,
  ink,
  setInk,
  brush,
  setBrush,
  sel,
  setSel,
  picked,
  swatches,
  shownInk,
  tile,
  canUndo,
  canRedo,
  hasPixels,
  onUndo,
  onRedo,
  onShift,
  onRecolour,
  onRemove,
  onClear,
}: {
  tool: Tool
  setTool: (tool: Tool) => void
  ink: string
  setInk: (ink: string) => void
  brush: number
  setBrush: (brush: number) => void
  sel: Box | null
  setSel: (sel: Box | null) => void
  picked: number
  swatches: { id: string; label: string; shown: string }[]
  shownInk: string
  tile: string
  canUndo: boolean
  canRedo: boolean
  hasPixels: boolean
  onUndo: () => void
  onRedo: () => void
  onShift: (dx: number, dy: number) => void
  onRecolour: () => void
  onRemove: () => void
  onClear: () => void
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {TOOLS.map((one) => (
          <Button
            key={one.id}
            variant={tool === one.id ? "default" : "outline"}
            aria-pressed={tool === one.id}
            onClick={() => setTool(one.id)}
          >
            {one.id === "paint" ? (
              <HugeiconsIcon icon={PaintBrush01Icon} data-icon="inline-start" />
            ) : one.id === "erase" ? (
              <HugeiconsIcon icon={EraserIcon} data-icon="inline-start" />
            ) : null}
            {one.label}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Colour
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {swatches.map((one) => (
            <button
              key={one.id}
              type="button"
              title={one.label}
              aria-label={one.label}
              aria-pressed={ink === one.id}
              onClick={() => {
                setInk(one.id)
                if (tool === "erase" || tool === "hand") setTool("paint")
              }}
              className={cn(
                "size-8 cursor-pointer border",
                ink === one.id && "ring-2 ring-primary ring-offset-2"
              )}
              style={{ background: one.shown }}
            />
          ))}
          <button
            type="button"
            title="The tile colour"
            aria-label="The tile colour"
            aria-pressed={ink === "tile"}
            onClick={() => {
              setInk("tile")
              if (tool === "erase" || tool === "hand") setTool("paint")
            }}
            className={cn(
              "size-8 cursor-pointer border",
              ink === "tile" && "ring-2 ring-primary ring-offset-2"
            )}
            style={{ background: tile }}
          />
          <Input
            type="color"
            aria-label="Any colour"
            value={shownInk.startsWith("#") ? shownInk : "#000000"}
            onChange={(event) => {
              setInk(event.target.value)
              if (tool === "erase" || tool === "hand") setTool("paint")
            }}
            className="h-8 w-12 cursor-pointer p-0.5"
          />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Brush
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((size) => (
            <Button
              key={size}
              variant={brush === size ? "default" : "outline"}
              aria-pressed={brush === size}
              onClick={() => setBrush(size)}
            >
              {size === 1 ? "1 pixel" : `${size} by ${size}`}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Selected group
        </p>
        {sel ? (
          <>
            <p className="text-sm text-muted-foreground">
              {picked === 0
                ? "No painted pixels in the box."
                : `${picked} painted ${picked === 1 ? "pixel" : "pixels"}.`}{" "}
              Move them with the arrows or the arrow keys.
            </p>
            <div className="grid grid-cols-4 gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Move left"
                onClick={() => onShift(-1, 0)}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Move up"
                onClick={() => onShift(0, -1)}
              >
                <HugeiconsIcon icon={ArrowUp01Icon} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Move down"
                onClick={() => onShift(0, 1)}
              >
                <HugeiconsIcon icon={ArrowDown01Icon} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Move right"
                onClick={() => onShift(1, 0)}
              >
                <HugeiconsIcon icon={ArrowRight01Icon} />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" disabled={!picked} onClick={onRecolour}>
                Use this colour
              </Button>
              <Button variant="outline" disabled={!picked} onClick={onRemove}>
                <HugeiconsIcon icon={Delete02Icon} data-icon="inline-start" />
                Delete
              </Button>
            </div>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setSel(null)}
            >
              Clear selection
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Pick Select, then drag a box round the pixels you want to move,
            recolour or delete.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={!canUndo} onClick={onUndo}>
          <HugeiconsIcon icon={Undo02Icon} data-icon="inline-start" />
          Undo
        </Button>
        <Button variant="outline" disabled={!canRedo} onClick={onRedo}>
          <HugeiconsIcon icon={Redo02Icon} data-icon="inline-start" />
          Redo
        </Button>
      </div>
      <Button
        variant="ghost"
        className="w-full"
        disabled={!hasPixels}
        onClick={onClear}
      >
        Remove all touch-ups
      </Button>
    </div>
  )
}
