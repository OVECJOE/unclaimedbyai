import { ImageResponse } from "next/og"
import { ApiError, type BrandSheet } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import { PALETTES, compose, logo, toSvg } from "@/lib/wordmark"

export const alt = "A brand sheet"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  let sheet: BrandSheet | null = null
  try {
    sheet = await apiServer<BrandSheet>(
      `/api/v1/sheets/${encodeURIComponent((await params).slug)}`
    )
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
  }
  const palette = PALETTES[sheet?.mark?.palette ?? 0] ?? PALETTES[0]
  const svg = sheet
    ? toSvg(compose(logo(sheet.name, sheet.variant, sheet.mark), "wide", 1.6))
    : null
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
