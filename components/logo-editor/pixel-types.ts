/** A painted pixel: column, row and a tone token or #hex colour. */
export type Cell = [number, number, string]
export type Tool = "paint" | "erase" | "select" | "hand"
/** A box of pixels, both corners included. */
export type Box = { x0: number; y0: number; x1: number; y1: number }

export const TOOLS: { id: Tool; label: string }[] = [
  { id: "paint", label: "Paint" },
  { id: "erase", label: "Erase" },
  { id: "select", label: "Select" },
  { id: "hand", label: "Move view" },
]
