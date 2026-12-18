/**
 * The brand pack's zip, drawn when it is asked for. Only a paid pack gives
 * files; its private id is the key.
 */
import { ApiError } from "@/lib/api"
import { buildPack, slugOf } from "@/lib/brand-pack/draw/pack"
import { getPack } from "@/lib/pack"

export const runtime = "nodejs"
// Drawing a pack takes seconds, not minutes; this is the ceiling.
export const maxDuration = 120

// The last few packs drawn on this server, or being drawn now, so a second
// click, or a download manager asking twice, does not draw it again.
const recent = new Map<string, Promise<Uint8Array>>()
const KEEP = 6

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(id)) {
    return new Response("Not found", { status: 404 })
  }
  let pack
  try {
    pack = await getPack(id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return new Response("Not found", { status: 404 })
    }
    throw error
  }
  if (pack.status !== "paid") {
    return new Response(
      pack.status === "refunded"
        ? "This pack was refunded."
        : "This pack is not paid for yet.",
      { status: 403 }
    )
  }

  // Keyed by the logo too: a pack given another logo is drawn again.
  const key = `${id}:${JSON.stringify(pack.design)}`
  let drawing = recent.get(key)
  if (!drawing) {
    drawing = buildPack({
      name: pack.name,
      design: pack.design,
      report: pack.report,
    })
    // A failed drawing is not kept, so the next click tries again.
    drawing.catch(() => recent.delete(key))
    recent.set(key, drawing)
    if (recent.size > KEEP) recent.delete(recent.keys().next().value!)
  }
  const data = await drawing
  return new Response(data as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(data.length),
      "Content-Disposition": `attachment; filename="${slugOf(pack.name)}-brand-pack.zip"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  })
}
