"use client"

import { ZoomInAreaIcon, ZoomOutAreaIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useMemo, useRef, useState } from "react"
import PixelTools from "@/components/logo-editor/pixel-tools"
import type { Box, Cell, Tool } from "@/components/logo-editor/pixel-types"
import { Drawing } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import {
  colour,
  compose,
  logo,
  TOUCH_GRID as N,
  type Design,
  type Tone,
  type Touch,
} from "@/lib/wordmark"

const key = (c: number, r: number) => r * N + c

/** The icon, zoomed in to its pixels. Paint, erase, or drag a box round a
 *  group of pixels to move, recolour or delete them together. */
export default function PixelPad({
  name,
  draft,
  onChange,
}: {
  name: string
  draft: Design
  onChange: (touch: Touch | undefined) => void
}) {
  const cells = useMemo(() => draft.touch?.cells ?? [], [draft.touch])
  const [tool, setTool] = useState<Tool>("paint")
  const [ink, setInk] = useState("ink")
  const [brush, setBrush] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [hover, setHover] = useState<[number, number] | null>(null)
  const [sel, setSel] = useState<Box | null>(null)
  const [past, setPast] = useState<Cell[][]>([])
  const [future, setFuture] = useState<Cell[][]>([])
  const view = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const drag = useRef<
    | { kind: "paint"; map: Map<number, string>; last: [number, number] }
    | { kind: "select"; at: [number, number] }
    | { kind: "hand"; x: number; y: number; pan: { x: number; y: number } }
    | null
  >(null)

  const drawing = useMemo(
    () => compose(logo(name, 0, draft), "icon", 1),
    [name, draft]
  )
  const palette = drawing.palette
  const first = drawing.els[0]
  const tile =
    first && "fill" in first && first.fill && first.fill !== "none"
      ? colour(first.fill as Tone, palette)
      : palette.accent
  const swatches: { id: string; label: string; shown: string }[] = [
    { id: "ink", label: "Name colour", shown: palette.ink },
    { id: "accent", label: "Accent", shown: palette.accent },
    { id: "bg", label: "Background", shown: palette.bg },
    {
      id: "glyph",
      label: "Symbol on the tile",
      shown: palette.glyph ?? palette.ink,
    },
  ]
  const shownInk = ink.startsWith("#")
    ? ink
    : (swatches.find((s) => s.id === ink)?.shown ?? palette.ink)

  function commit(next: Cell[], remember = true) {
    if (remember) {
      setPast((p) => [...p.slice(-99), cells])
      setFuture([])
    }
    onChange(next.length ? { cells: next } : undefined)
  }

  function at(event: { clientX: number; clientY: number }): [number, number] {
    const box = grid.current!.getBoundingClientRect()
    const c = Math.floor(((event.clientX - box.left) / box.width) * N)
    const r = Math.floor(((event.clientY - box.top) / box.height) * N)
    return [Math.min(N - 1, Math.max(0, c)), Math.min(N - 1, Math.max(0, r))]
  }

  function stamp(map: Map<number, string>, c: number, r: number) {
    const from = -Math.floor((brush - 1) / 2)
    for (let dy = 0; dy < brush; dy += 1) {
      for (let dx = 0; dx < brush; dx += 1) {
        const x = c + from + dx
        const y = r + from + dy
        if (x < 0 || y < 0 || x >= N || y >= N) continue
        if (tool === "erase") {
          // Take a painted pixel away; on bare icon, cut it to the tile.
          if (map.has(key(x, y)) && map.get(key(x, y)) !== "tile")
            map.delete(key(x, y))
          else map.set(key(x, y), "tile")
        } else map.set(key(x, y), ink)
      }
    }
  }

  const toCells = (map: Map<number, string>): Cell[] =>
    [...map].map(([k, v]) => [k % N, Math.floor(k / N), v])

  function down(event: React.PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId)
    const [c, r] = at(event)
    if (tool === "hand") {
      drag.current = { kind: "hand", x: event.clientX, y: event.clientY, pan }
    } else if (tool === "select") {
      drag.current = { kind: "select", at: [c, r] }
      setSel({ x0: c, y0: r, x1: c, y1: r })
    } else {
      const map = new Map<number, string>(
        cells.map(([x, y, v]) => [key(x, y), v])
      )
      drag.current = { kind: "paint", map, last: [c, r] }
      setPast((p) => [...p.slice(-99), cells])
      setFuture([])
      stamp(map, c, r)
      commit(toCells(map), false)
    }
  }

  function move(event: React.PointerEvent) {
    const [c, r] = at(event)
    setHover([c, r])
    const now = drag.current
    if (!now) return
    if (now.kind === "paint") {
      // Fill in the pixels a fast stroke jumped over.
      const [x0, y0] = now.last
      const steps = Math.max(Math.abs(c - x0), Math.abs(r - y0), 1)
      for (let i = 1; i <= steps; i += 1) {
        stamp(
          now.map,
          Math.round(x0 + ((c - x0) * i) / steps),
          Math.round(y0 + ((r - y0) * i) / steps)
        )
      }
      now.last = [c, r]
      commit(toCells(now.map), false)
    } else if (now.kind === "select") {
      const [sx, sy] = now.at
      setSel({
        x0: Math.min(sx, c),
        y0: Math.min(sy, r),
        x1: Math.max(sx, c),
        y1: Math.max(sy, r),
      })
    } else {
      const size = view.current!.getBoundingClientRect()
      setPan(
        clampPan(
          now.pan.x - (event.clientX - now.x) / size.width,
          now.pan.y - (event.clientY - now.y) / size.height,
          zoom
        )
      )
    }
  }

  const up = () => {
    drag.current = null
  }

  function clampPan(x: number, y: number, z: number) {
    const max = Math.max(0, z - 1)
    return {
      x: Math.min(max, Math.max(0, x)),
      y: Math.min(max, Math.max(0, y)),
    }
  }

  function zoomTo(z: number) {
    const next = Math.min(8, Math.max(1, z))
    // Keep what is in the middle of the view in the middle.
    setPan((p) =>
      clampPan(
        ((p.x + 0.5) / zoom) * next - 0.5,
        ((p.y + 0.5) / zoom) * next - 0.5,
        next
      )
    )
    setZoom(next)
  }

  const inside = (c: number, r: number) =>
    !!sel && c >= sel.x0 && c <= sel.x1 && r >= sel.y0 && r <= sel.y1

  function shift(dx: number, dy: number) {
    if (!sel) return
    const next: Cell[] = []
    for (const [c, r, v] of cells) {
      if (inside(c, r)) {
        const x = c + dx
        const y = r + dy
        if (x >= 0 && y >= 0 && x < N && y < N) next.push([x, y, v])
      } else next.push([c, r, v])
    }
    // What was under the moved group stays; the moved group lands on top.
    const seen = new Map<number, Cell>()
    for (const cell of next) seen.set(key(cell[0], cell[1]), cell)
    commit([...seen.values()])
    setSel({
      x0: Math.max(0, sel.x0 + dx),
      y0: Math.max(0, sel.y0 + dy),
      x1: Math.min(N - 1, sel.x1 + dx),
      y1: Math.min(N - 1, sel.y1 + dy),
    })
  }

  function recolour() {
    commit(cells.map(([c, r, v]) => (inside(c, r) ? [c, r, ink] : [c, r, v])))
  }

  function remove() {
    commit(cells.filter(([c, r]) => !inside(c, r)))
  }

  function undo() {
    const last = past.at(-1)
    if (!last) return
    setPast(past.slice(0, -1))
    setFuture((f) => [cells, ...f])
    commit(last, false)
  }

  function redo() {
    const [next, ...rest] = future
    if (!next) return
    setFuture(rest)
    setPast((p) => [...p, cells])
    commit(next, false)
  }

  const picked = sel ? cells.filter(([c, r]) => inside(c, r)).length : 0

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="space-y-2">
        <div
          ref={view}
          tabIndex={0}
          aria-label="Icon, zoomed to its pixels"
          onKeyDown={(event) => {
            const step: Record<string, [number, number]> = {
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
            }
            if (sel && step[event.key]) {
              event.preventDefault()
              shift(...step[event.key])
            } else if (
              (event.metaKey || event.ctrlKey) &&
              event.key.toLowerCase() === "z"
            ) {
              event.preventDefault()
              if (event.shiftKey) redo()
              else undo()
            }
          }}
          className="relative mx-auto aspect-square w-full max-w-[34rem] touch-none overflow-hidden border bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div
            ref={grid}
            className={cn(
              "absolute top-0 left-0",
              tool === "hand"
                ? "cursor-grab"
                : tool === "select"
                  ? "cursor-cell"
                  : "cursor-crosshair"
            )}
            style={{
              width: `${zoom * 100}%`,
              height: `${zoom * 100}%`,
              transform: `translate(${(-pan.x / zoom) * 100}%, ${(-pan.y / zoom) * 100}%)`,
            }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={() => setHover(null)}
          >
            <Drawing drawing={drawing} label={`${name} as an icon`} />
            <svg
              viewBox={`0 0 ${N} ${N}`}
              className="pointer-events-none absolute inset-0 size-full"
              aria-hidden
            >
              {zoom >= 3 ? (
                <>
                  <defs>
                    <pattern
                      id="pixel-grid"
                      width="1"
                      height="1"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M1 0H0V1"
                        fill="none"
                        stroke="#7008E7"
                        strokeOpacity="0.3"
                        strokeWidth="0.035"
                      />
                    </pattern>
                  </defs>
                  <rect width={N} height={N} fill="url(#pixel-grid)" />
                </>
              ) : null}
              {hover && (tool === "paint" || tool === "erase") ? (
                <rect
                  x={hover[0] - Math.floor((brush - 1) / 2)}
                  y={hover[1] - Math.floor((brush - 1) / 2)}
                  width={brush}
                  height={brush}
                  fill="none"
                  stroke="#7008E7"
                  strokeWidth="0.12"
                />
              ) : null}
              {sel ? (
                <rect
                  x={sel.x0}
                  y={sel.y0}
                  width={sel.x1 - sel.x0 + 1}
                  height={sel.y1 - sel.y0 + 1}
                  fill="#7008E7"
                  fillOpacity="0.12"
                  stroke="#7008E7"
                  strokeWidth="0.15"
                  strokeDasharray="0.5 0.35"
                />
              ) : null}
            </svg>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-[34rem] items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom out"
            onClick={() => zoomTo(zoom - 1)}
          >
            <HugeiconsIcon icon={ZoomOutAreaIcon} />
          </Button>
          <Slider
            min={1}
            max={8}
            step={0.5}
            value={[zoom]}
            onValueChange={([z]) => zoomTo(z)}
            aria-label="Zoom"
          />
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom in"
            onClick={() => zoomTo(zoom + 1)}
          >
            <HugeiconsIcon icon={ZoomInAreaIcon} />
          </Button>
          <span className="w-10 text-right text-sm text-muted-foreground tabular-nums">
            {zoom}x
          </span>
        </div>
      </div>

      <PixelTools
        tool={tool}
        setTool={setTool}
        ink={ink}
        setInk={setInk}
        brush={brush}
        setBrush={setBrush}
        sel={sel}
        setSel={setSel}
        picked={picked}
        swatches={swatches}
        shownInk={shownInk}
        tile={tile}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        hasPixels={cells.length > 0}
        onUndo={undo}
        onRedo={redo}
        onShift={shift}
        onRecolour={recolour}
        onRemove={remove}
        onClear={() => commit([])}
      />
    </div>
  )
}
