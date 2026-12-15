import {
  compose,
  logo,
  toSvg,
  type Composed,
  type Design,
  type Kind,
} from "@/lib/wordmark"

/** The files of a brand kit: every version as SVG, the sizes a website and
 *  an app need as PNG, and the colours and typeface in plain words. */

type KitFile = { name: string; data: Uint8Array }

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

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (bytes: Uint8Array) => {
  let c = 0xffffffff
  for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** A zip with every file stored, not compressed. Small and dependable. */
export function zip(files: KitFile[]): Blob {
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  for (const file of files) {
    const name = encoder.encode(file.name)
    const crc = crc32(file.data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, file.data.length, true)
    local.setUint32(22, file.data.length, true)
    local.setUint16(26, name.length, true)
    parts.push(new Uint8Array(local.buffer), name, file.data)
    const entry = new DataView(new ArrayBuffer(46))
    entry.setUint32(0, 0x02014b50, true)
    entry.setUint16(4, 20, true)
    entry.setUint16(6, 20, true)
    entry.setUint16(8, 0x0800, true)
    entry.setUint32(16, crc, true)
    entry.setUint32(20, file.data.length, true)
    entry.setUint32(24, file.data.length, true)
    entry.setUint16(28, name.length, true)
    entry.setUint32(42, offset, true)
    central.push(new Uint8Array(entry.buffer), name)
    offset += 30 + name.length + file.data.length
  }
  const size = central.reduce((sum, part) => sum + part.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, size, true)
  end.setUint32(16, offset, true)
  return new Blob(
    [...parts, ...central, new Uint8Array(end.buffer)] as BlobPart[],
    {
      type: "application/zip",
    }
  )
}

export async function buildKit(
  name: string,
  variant: number,
  design?: Design | null
): Promise<Blob> {
  const mark = logo(name, variant, design)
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
  return zip(files)
}
