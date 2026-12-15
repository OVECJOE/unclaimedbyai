import { png } from "@/lib/logo-kit"
import type { Composed } from "@/lib/wordmark"

/** Saves a logo drawing as a PNG file of the given width. */
export async function downloadPng(
  drawing: Composed,
  width: number,
  file: string
) {
  const bytes = await png(drawing, width, undefined)
  const link = document.createElement("a")
  link.href = URL.createObjectURL(
    new Blob([bytes as BlobPart], { type: "image/png" })
  )
  link.download = file
  link.click()
  URL.revokeObjectURL(link.href)
}
