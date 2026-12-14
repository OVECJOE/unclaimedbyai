import { get } from "@vercel/blob"
import { NextResponse } from "next/server"
import { blobAuth } from "@/lib/blog/blob"

// Cached by the CDN through Cache-Control below; a `revalidate` export would
// add an ISR entry for every image path.
export const dynamic = "force-dynamic"

type Params = { params: Promise<{ pathname: string[] }> }

export async function GET(_request: Request, { params }: Params) {
  const { pathname } = await params

  if (
    pathname.length === 0 ||
    pathname[0] !== "blog" ||
    pathname.some(
      (segment) => segment === "" || segment === "." || segment === ".."
    )
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  try {
    const result = await get(pathname.join("/"), {
      access: "private",
      ...blobAuth(),
    })
    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Content-Length": String(result.blob.size),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch (error) {
    // Without this a broken store looks like a missing picture.
    console.error("Blog image could not be read:", error)
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
}
