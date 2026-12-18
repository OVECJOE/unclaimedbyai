/**
 * One page of the brand guide, drawn for the sample name by the same code
 * that draws a bought pack's PDF. Drawn once, when the site is built.
 */
import { facesOf, png } from "@/lib/brand-pack/draw/kit"
import { PAGE_H, PAGE_W, guidePages } from "@/lib/brand-pack/draw/guide"
import { brandTheme } from "@/lib/brand-pack/theme"
import { SAMPLE } from "@/lib/landing-sample"
import { logo, type Design } from "@/lib/wordmark"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return [1, 2, 3, 4, 5, 6].map((page) => ({ page: String(page) }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> }
) {
  const { page } = await params
  const index = Number(page) - 1
  const top = SAMPLE.names[0]
  const full = logo(top.name, 0, top.design as Design)
  const theme = brandTheme(full.palette, full.font)
  const faces = await facesOf(theme)
  const pages = guidePages({ name: top.name, full, theme }, faces)
  const element = pages[index]
  if (!element) return new Response("Not found", { status: 404 })
  const data = await png(element, PAGE_W, PAGE_H, faces)
  return new Response(data as BodyInit, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
