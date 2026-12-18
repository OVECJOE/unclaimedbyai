/**
 * A name's brand pack, drawn into one zip: every logo file, the icons a
 * website and an app need, the social set, the brand guide, the files AI
 * tools read, and the record of the check.
 *
 * Drawn on demand from the logo bought, so nothing is stored and a later
 * improvement to how a piece is drawn reaches every pack.
 */
import "server-only"
import { shownDomain } from "@/lib/brand-pack/art-parts"
import { facesOf, logoPng } from "@/lib/brand-pack/draw/kit"
import { guidePages, pdfOf, recordPage } from "@/lib/brand-pack/draw/guide"
import { socialFiles } from "@/lib/brand-pack/draw/social"
import { designMd, themeCss, tokensJson } from "@/lib/brand-pack/files"
import { brandTheme } from "@/lib/brand-pack/theme"
import type { CheckReport } from "@/lib/api"
import { checkView } from "@/lib/check-view"
import { compose, logo, toSvg, type Design } from "@/lib/wordmark"
import { zip, type ZipFile } from "@/lib/zip"

const encoder = new TextEncoder()
const text = (name: string, body: string): ZipFile => ({
  name,
  data: encoder.encode(body),
})

/** A favicon.ico holding PNGs, which every browser since 2007 reads. */
function ico(images: [number, Uint8Array][]): Uint8Array {
  const head = 6 + images.length * 16
  const size = head + images.reduce((sum, [, data]) => sum + data.length, 0)
  const out = new Uint8Array(size)
  const view = new DataView(out.buffer)
  view.setUint16(2, 1, true)
  view.setUint16(4, images.length, true)
  let at = head
  images.forEach(([px, data], index) => {
    const entry = 6 + index * 16
    view.setUint8(entry, px >= 256 ? 0 : px)
    view.setUint8(entry + 1, px >= 256 ? 0 : px)
    view.setUint16(entry + 4, 1, true)
    view.setUint16(entry + 6, 32, true)
    view.setUint32(entry + 8, data.length, true)
    view.setUint32(entry + 12, at, true)
    out.set(data, at)
    at += data.length
  })
  return out
}

export function slugOf(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "brand"
  )
}

function readme(name: string, slug: string, report: CheckReport | null) {
  return `${name} brand pack

logo/      Every version of the logo. Use the SVG files wherever you can;
           the PNGs are for places that will not take SVG.
icons/     The app icon, the home-screen icons and the favicon sizes.
           favicon-16 and favicon-32 are cropped closer on purpose, so they
           stay clear when small.
social/    Each platform's pictures at the size it asks for: the X header
           and profile picture, three Instagram posts and a story, the
           LinkedIn banner and company logo, and the picture shown when
           someone shares your website.
guide/     ${slug}-brand-guide.pdf: how to use the logo, the colours and the
           type, for anyone who works on the brand.
ai/        DESIGN.md, tokens.json and globals.css. Put DESIGN.md at the top
           of your project and the logo SVGs in a folder called brand/.
           Claude Code, Cursor, Lovable and v0 then build in ${name}'s
           colours and type instead of their own defaults. globals.css is a
           shadcn and Tailwind theme to paste into your stylesheet.
${
  report
    ? `record/    The record of the check that found ${name} free, as a PDF and
           as data. Anyone can open it again at the address printed on it.
`
    : ""
}
The heading and body typefaces are free on Google Fonts.

Made with UnclaimedbyAI.
`
}

export type PackInput = {
  name: string
  design: Design
  report: CheckReport | null
}

export async function buildPack({
  name,
  design,
  report,
}: PackInput): Promise<Uint8Array> {
  const full = logo(name, design)
  // Checkout only takes a logo with a drawn mark; an older pack without one
  // cannot be drawn.
  if (!full) throw new Error("This pack's logo has no drawn mark")
  const theme = brandTheme(full.palette, full.font)
  const faces = await facesOf(theme)
  const slug = slugOf(name)
  const brand = { name, full, theme }
  const free = report
    ? checkView(name, report).first.find((claim) => claim.kind === "domain")
        ?.label
    : undefined
  const domain = shownDomain(name, free)
  const root = `${slug}-brand-pack/`
  const files: ZipFile[] = []
  const add = (path: string, data: Uint8Array) =>
    files.push({ name: root + path, data })

  // The logo, in every version, as vectors and as pictures.
  const view = (kind: Parameters<typeof compose>[1], aspect = 3) =>
    compose(full, kind, aspect)
  const versions: [string, ReturnType<typeof view>, number][] = [
    [`${slug}-logo`, view("wide"), 2400],
    [`${slug}-logo-reversed`, view("reversed"), 2400],
    [`${slug}-compact`, view("compact", 1.2), 1600],
    [`${slug}-icon`, view("icon", 1), 1024],
  ]
  for (const [file, drawing, width] of versions) {
    add(`logo/svg/${file}.svg`, encoder.encode(toSvg(drawing)))
    add(`logo/png/${file}.png`, await logoPng(drawing, width))
  }
  // The logo with no ground, for placing on a page or a photo.
  const wide = view("wide")
  const bare = { ...wide, els: wide.els.slice(1) }
  add(`logo/svg/${slug}-logo-transparent.svg`, encoder.encode(toSvg(bare)))
  add(`logo/png/${slug}-logo-transparent.png`, await logoPng(bare, 2400))

  // Icons for a website and an app.
  const icon = view("icon", 1)
  const favicon = view("favicon", 1)
  add("icons/favicon.svg", encoder.encode(toSvg(favicon)))
  for (const px of [1024, 512, 192]) {
    add(`icons/icon-${px}.png`, await logoPng(icon, px, px))
  }
  add("icons/apple-touch-icon.png", await logoPng(icon, 180, 180))
  const small: [number, Uint8Array][] = []
  for (const px of [16, 32, 48]) {
    const data = await logoPng(px <= 32 ? favicon : icon, px, px)
    small.push([px, data])
    if (px !== 48) add(`icons/favicon-${px}.png`, data)
  }
  add("icons/favicon.ico", ico(small))

  // The social set.
  for (const [path, data] of await socialFiles(full, name, domain, faces)) {
    add(path, data)
  }

  // The brand guide.
  add(
    `guide/${slug}-brand-guide.pdf`,
    await pdfOf(guidePages(brand, faces), faces, `${name} brand guide`)
  )

  // For AI tools.
  add("ai/DESIGN.md", encoder.encode(designMd(name, theme)))
  add("ai/tokens.json", encoder.encode(tokensJson(theme)))
  add("ai/globals.css", encoder.encode(themeCss(theme)))

  // The record of the check.
  if (report) {
    add(
      `record/${slug}-check-record.pdf`,
      await pdfOf(
        [recordPage(brand, report, faces)],
        faces,
        `${name} check record`
      )
    )
    add("record/record.json", encoder.encode(JSON.stringify(report, null, 2)))
  }

  files.unshift(text(`${root}README.txt`, readme(name, slug, report)))
  return zip(files)
}
