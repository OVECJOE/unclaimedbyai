import {
  compose,
  logo,
  toSvg,
  type Composed,
  type Design,
  type Kind,
} from "@/lib/wordmark"
import { zip as zipBytes, type ZipFile as KitFile } from "@/lib/zip"

/** The files of a brand kit: every version as SVG, the sizes a website and
 *  an app need as PNG, and the colours and typeface in plain words. */

const encoder = new TextEncoder()
const text = (name: string, body: string): KitFile => ({
  name,
  data: encoder.encode(body),
})

/** Draws a composed logo to a PNG at the given pixel width. */
export async function png(
  drawing: Composed,
  width: number,
  height?: number
): Promise<Uint8Array> {
  const [, , vw, vh] = drawing.viewBox
  const h = height ?? Math.round((width * vh) / vw)
  const svg = toSvg(drawing).replace(
    "<svg ",
    `<svg width="${width}" height="${h}" `
  )
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = h
    canvas.getContext("2d")!.drawImage(image, 0, 0, width, h)
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/png")
    )
    return new Uint8Array(await blob!.arrayBuffer())
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function buildKit(name: string, design: Design): Promise<Blob> {
  const mark = logo(name, design)
  if (!mark) throw new Error("This name has no drawn logo yet")
  const slug = mark.name || "logo"
  const view = (kind: Kind, aspect = 3) => compose(mark, kind, aspect)
  const svgs: [string, Composed][] = [
    [`${slug}-logo.svg`, view("wide")],
    [`${slug}-logo-reversed.svg`, view("reversed")],
    [`${slug}-compact.svg`, view("compact", 1.2)],
    [`${slug}-icon.svg`, view("icon", 1)],
    [`${slug}-favicon.svg`, view("favicon", 1)],
  ]
  const files: KitFile[] = svgs.map(([file, drawing]) =>
    text(`svg/${file}`, toSvg(drawing))
  )
  const pngs: [string, Composed, number, number?][] = [
    [`${slug}-logo.png`, view("wide"), 1600],
    [`${slug}-logo-reversed.png`, view("reversed"), 1600],
    [`${slug}-compact.png`, view("compact", 1.2), 1000],
    [`icons/icon-512.png`, view("icon", 1), 512, 512],
    [`icons/icon-192.png`, view("icon", 1), 192, 192],
    [`icons/apple-touch-icon.png`, view("icon", 1), 180, 180],
    [`icons/favicon-32.png`, view("favicon", 1), 32, 32],
    [`icons/favicon-16.png`, view("favicon", 1), 16, 16],
  ]
  for (const [file, drawing, width, height] of pngs) {
    files.push({
      name: file.startsWith("icons/") ? file : `png/${file}`,
      data: await png(drawing, width, height),
    })
  }
  const colours = mark.palette
  files.push(
    text(
      "brand.txt",
      [
        `${name}: first brand kit`,
        "",
        `Typeface: ${mark.font}`,
        `Background: ${colours.bg}`,
        `Name: ${colours.ink}`,
        `Accent: ${colours.accent}`,
        "",
        "svg/   every version as scalable vectors",
        "png/   the main logos as images",
        "icons/ app and website icons, with the favicon sizes",
        "",
        "Use the favicon files below 32 pixels; they are drawn heavier on",
        "purpose so they stay clear when small.",
      ].join("\n")
    )
  )
  return new Blob([zipBytes(files) as BlobPart], { type: "application/zip" })
}
