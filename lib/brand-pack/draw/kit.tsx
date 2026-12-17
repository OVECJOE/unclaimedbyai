/**
 * What every drawn file of the pack is made with: the brand's own fonts read
 * from disk, a logo turned into a picture the renderer can place, and the
 * renderer itself, which sets text as shapes and writes a PNG.
 */
import "server-only"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import type { ReactElement } from "react"
import { fontFile } from "@/lib/brand-pack/font-files"
import { artWeights, type BrandTheme } from "@/lib/brand-pack/theme"
import { svgBody, toSvg, type Composed } from "@/lib/wordmark"

type Font = {
  name: string
  data: ArrayBuffer
  weight: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
  style: "normal"
}

const FOLDER = path.join(process.cwd(), "lib", "brand-pack", "fonts")
const loaded = new Map<string, Promise<ArrayBuffer>>()

function read(family: string, weight: number): Promise<ArrayBuffer> {
  const file = fontFile(family, weight)
  let found = loaded.get(file)
  if (!found) {
    found = readFile(path.join(FOLDER, file)).then((data) =>
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
    )
    // A failed read is not kept, so the next pack tries again.
    found.catch(() => loaded.delete(file))
    loaded.set(file, found)
  }
  return found
}

/** The weights the artwork is set in, with the files they come from. */
export type Faces = {
  heading: { family: string; weight: number }
  body: { family: string; weight: number }
  strong: { family: string; weight: number }
  fonts: Font[]
}

export async function facesOf(theme: BrandTheme): Promise<Faces> {
  const w = artWeights(theme)
  const wanted: [string, number][] = [
    [theme.heading.family, w.heading],
    [theme.body.family, w.body],
    [theme.body.family, w.bodyStrong],
  ]
  const unique = wanted.filter(
    ([family, weight], index) =>
      wanted.findIndex(([f, x]) => f === family && x === weight) === index
  )
  const fonts = await Promise.all(
    unique.map(async ([family, weight]) => ({
      name: family,
      data: await read(family, weight),
      weight: weight as Font["weight"],
      style: "normal" as const,
    }))
  )
  return {
    heading: { family: theme.heading.family, weight: w.heading },
    body: { family: theme.body.family, weight: w.body },
    strong: { family: theme.body.family, weight: w.bodyStrong },
    fonts,
  }
}

/** A picture source for an SVG string. */
export function svgSource(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}

/** A logo drawing as a picture source. */
export function drawn(drawing: Composed): string {
  return svgSource(toSvg(drawing))
}

/** A logo drawing inside a larger SVG, with other shapes round it. */
export function nested(
  drawing: Composed,
  box: [number, number, number, number],
  extra = "",
  transform?: string,
  /** Fill the box exactly, out of proportion: only to show what not to do. */
  stretch = false
): string {
  const [x, y, w, h] = box
  const inner = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${drawing.viewBox.join(" ")}"${stretch ? ' preserveAspectRatio="none"' : ""}>${svgBody(drawing)}</svg>`
  return transform
    ? `${extra}<g transform="${transform}">${inner}</g>`
    : `${extra}${inner}`
}

/** Draws an element to a PNG of exactly this size. */
export async function png(
  element: ReactElement,
  width: number,
  height: number,
  faces?: Faces
): Promise<Uint8Array> {
  const response = new ImageResponse(element, {
    width,
    height,
    ...(faces ? { fonts: faces.fonts } : {}),
  })
  return new Uint8Array(await response.arrayBuffer())
}

/** A logo drawing alone as a PNG, filling the size given. */
export function logoPng(
  drawing: Composed,
  width: number,
  height?: number
): Promise<Uint8Array> {
  const [, , vw, vh] = drawing.viewBox
  const h = height ?? Math.round((width * vh) / vw)
  return png(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={drawn(drawing)} width={width} height={h} alt="" />,
    width,
    h
  )
}
