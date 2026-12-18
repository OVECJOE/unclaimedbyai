import { ImageResponse } from "next/og"
import { getSheet } from "@/lib/landing-sheets"
import { PALETTES, compose, logo, toSvg } from "@/lib/wordmark"

export const alt = "A brand sheet"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
// Drawn once and kept, not drawn again for every link preview.
export const revalidate = 60
export const generateStaticParams = () => []

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const sheet = await getSheet((await params).slug)
  const palette = PALETTES[sheet?.mark?.palette ?? 0] ?? PALETTES[0]
  const full = sheet ? logo(sheet.name, sheet.mark) : null
  const svg = full ? toSvg(compose(full, "wide", 1.6)) : null
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: palette.bg,
      }}
    >
      {svg ? (
        <img
          alt=""
          width={1000}
          height={560}
          src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
        />
      ) : null}
    </div>,
    size
  )
}
