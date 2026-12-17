/**
 * The brand guide and the record of the check, as A4 pages for print: the
 * same six pages the page previews, then a PDF of them. Pages are drawn at
 * 300 dots an inch, so they print sharp.
 */
/* eslint-disable @next/next/no-img-element */
import "server-only"
import { PDFDocument } from "pdf-lib"
import { fit } from "@/lib/brand-pack/art-parts"
import {
  drawn,
  nested,
  png,
  svgSource,
  type Faces,
} from "@/lib/brand-pack/draw/kit"
import type { BrandTheme } from "@/lib/brand-pack/theme"
import type { CheckReport } from "@/lib/api"
import { RESULT, ordered, statement, when, type Line } from "@/lib/check-record"
import { platformName } from "@/lib/name-facts"
import { SITE_URL } from "@/lib/site"
import { compose, type Composed, type Logo } from "@/lib/wordmark"

/** A4 across, at 300 dots an inch. */
export const PAGE_W = 3508
export const PAGE_H = 2480
/** One unit is a thousandth of the page's width. */
const u = (n: number) => Math.round((n * PAGE_W) / 1000)

const PAPER = "#FFFFFF"
const INK = "#16131F"
const QUIET = "#5B5868"
const TILE = "#F2F1F5"
const RULE = "#DEDBE6"

type Brand = { name: string; full: Logo; theme: BrandTheme }

function Page({
  brand,
  f,
  n,
  title,
  ground = PAPER,
  ink = INK,
  children,
}: {
  brand: Brand
  f: Faces
  n: number
  title?: string
  ground?: string
  ink?: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        width: PAGE_W,
        height: PAGE_H,
        display: "flex",
        flexDirection: "column",
        background: ground,
        color: ink,
        padding: u(60),
        fontFamily: f.body.family,
        fontWeight: f.body.weight,
      }}
    >
      {title ? (
        <div
          style={{
            display: "flex",
            fontFamily: f.heading.family,
            fontWeight: f.heading.weight,
            fontSize: u(40),
            lineHeight: 1.1,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </div>
      ) : null}
      <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>
        {children}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: u(11),
          color: ink,
        }}
      >
        <span>{brand.name} brand guide</span>
        <span>{n}</span>
      </div>
    </div>
  )
}

function Text({
  size = 15,
  colour = INK,
  strong,
  f,
  width,
  children,
}: {
  size?: number
  colour?: string
  strong?: boolean
  f: Faces
  width?: number
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        display: "flex",
        fontSize: u(size),
        lineHeight: 1.45,
        color: colour,
        fontWeight: strong ? f.strong.weight : f.body.weight,
        // The renderer refuses a style that is set to nothing.
        ...(width ? { width: u(width) } : {}),
      }}
    >
      {children}
    </div>
  )
}

function Picture({
  src,
  width,
  height,
}: {
  src: string
  width: number
  height: number
}) {
  return <img src={src} width={width} height={height} alt="" />
}

/** The wide logo with no ground of its own. */
function bareOf(full: Logo): Composed {
  const wide = compose(full, "wide", 3)
  return { ...wide, els: wide.els.slice(1) }
}

function cover(brand: Brand, f: Faces) {
  const bare = bareOf(brand.full)
  const [, , w, h] = fit(bare, [0, 0, u(600), u(260)])
  return (
    <Page
      brand={brand}
      f={f}
      n={1}
      ground={brand.full.palette.bg}
      ink={brand.full.palette.ink}
    >
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Picture src={drawn(bare)} width={w} height={h} />
      </div>
    </Page>
  )
}

function theLogo(brand: Brand, f: Faces) {
  const bare = bareOf(brand.full)
  const [x, y, vw, vh] = bare.viewBox
  const pad = vh * 0.45
  const outer = [x - pad, y - pad, vw + pad * 2, vh + pad * 2]
  const stroke = outer[2] / 400
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${outer.join(" ")}">${nested(
    bare,
    [x, y, vw, vh],
    `<rect x="${outer[0] + stroke}" y="${outer[1] + stroke}" width="${outer[2] - stroke * 2}" height="${outer[3] - stroke * 2}" fill="none" stroke="${INK}" stroke-opacity="0.45" stroke-width="${stroke}" stroke-dasharray="${stroke * 6} ${stroke * 4}"/>`
  )}</svg>`
  const [, , w, h] = fit({ ...bare, viewBox: outer as Composed["viewBox"] }, [
    0,
    0,
    u(520),
    u(400),
  ])
  return (
    <Page brand={brand} f={f} n={2} title="The logo">
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          gap: u(60),
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: u(18),
            width: u(300),
          }}
        >
          <Text f={f}>
            {`This is the ${brand.name} logo. Use the files in the logo folder as they are; they are the only versions.`}
          </Text>
          <Text f={f}>
            Keep clear space round it at least the height of its first letter,
            marked here by the dashed line. Nothing else goes inside it.
          </Text>
          <Text f={f}>
            Never smaller than 24 pixels high on screen or 8 mm in print. Below
            that, use the icon.
          </Text>
        </div>
        <Picture src={svgSource(svg)} width={w} height={h} />
      </div>
    </Page>
  )
}

function versions(brand: Brand, f: Faces) {
  const { full } = brand
  const tile = u(196)
  const reversed = compose(full, "reversed", 1)
  const items: [string, string, Composed, string, number][] = [
    [
      "Wide",
      "The website header, documents and email signatures.",
      bareOf(full),
      full.palette.bg,
      0.8,
    ],
    [
      "Stacked",
      "Square and tall spaces.",
      compose(full, "compact", 1),
      full.palette.bg,
      0.8,
    ],
    [
      "Reversed",
      "On dark grounds and over photographs.",
      { ...reversed, els: reversed.els.slice(1) },
      reversed.palette.bg,
      0.8,
    ],
    [
      "Icon",
      "App icon, profile pictures and the favicon.",
      compose(full, "icon"),
      TILE,
      0.6,
    ],
  ]
  return (
    <Page brand={brand} f={f} n={3} title="One logo, four shapes">
      <div
        style={{
          display: "flex",
          flex: 1,
          // Tiles line up along their top; the captions differ in length.
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          {items.map(([title, use, drawing, ground, share]) => {
            const [, , w, h] = fit(drawing, [0, 0, tile * share, tile * share])
            return (
              <div
                key={title}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: u(12),
                  width: tile,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: tile,
                    height: tile,
                    alignItems: "center",
                    justifyContent: "center",
                    background: ground,
                    border: `${u(1)}px solid ${RULE}`,
                  }}
                >
                  <Picture
                    src={drawn(drawing)}
                    width={Math.round(w)}
                    height={Math.round(h)}
                  />
                </div>
                <Text f={f} size={16} strong>
                  {title}
                </Text>
                <Text f={f} size={12} colour={QUIET}>
                  {use}
                </Text>
              </div>
            )
          })}
        </div>
      </div>
    </Page>
  )
}

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${n >> 16} ${(n >> 8) & 255} ${n & 255}`
}

function colour(brand: Brand, f: Faces) {
  const { theme } = brand
  const swatches: [string, string, string][] = [
    [
      "Primary",
      theme.light.primary,
      "Buttons, links and the one thing to press.",
    ],
    ["Ink", theme.light.foreground, "Text and the logo's name."],
    ["Ground", theme.logo.bg, "The logo's own background."],
    ["Surface", theme.light.muted, "Quiet panels, inputs and table rows."],
  ]
  return (
    <Page brand={brand} f={f} n={4} title="Colour">
      <div
        style={{
          display: "flex",
          flex: 1,
          gap: u(24),
          paddingTop: u(40),
          paddingBottom: u(30),
        }}
      >
        {swatches.map(([title, hex, use]) => (
          <div
            key={title}
            style={{ display: "flex", flexDirection: "column", flex: 1 }}
          >
            <div
              style={{
                display: "flex",
                flex: 1,
                background: hex,
                border: `${u(1)}px solid ${RULE}`,
              }}
            />
            <div style={{ display: "flex", height: u(14) }} />
            <Text f={f} size={16} strong>
              {title}
            </Text>
            <Text f={f} size={12}>
              {hex.toUpperCase()}
            </Text>
            <Text f={f} size={12}>
              {`RGB ${rgb(hex)}`}
            </Text>
            <div style={{ display: "flex", height: u(8) }} />
            <Text f={f} size={12} colour={QUIET}>
              {use}
            </Text>
          </div>
        ))}
      </div>
    </Page>
  )
}

function type(brand: Brand, f: Faces) {
  const { theme, name } = brand
  return (
    <Page brand={brand} f={f} n={5} title="Type">
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "flex-end",
          gap: u(70),
          paddingBottom: u(30),
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: f.heading.family,
            fontWeight: f.heading.weight,
            fontSize: u(300),
            lineHeight: 0.8,
          }}
        >
          Aa
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: u(14),
          }}
        >
          <Text f={f} size={13} strong>
            {`Headings: ${theme.heading.family}`}
          </Text>
          <div
            style={{
              display: "flex",
              fontFamily: f.heading.family,
              fontWeight: f.heading.weight,
              fontSize: u(56),
              lineHeight: 1.05,
              letterSpacing: "-0.01em",
            }}
          >
            {`${name} heading`}
          </div>
          <div style={{ display: "flex", height: u(20) }} />
          <Text f={f} size={13} strong>
            {`Body and interface: ${theme.body.family}`}
          </Text>
          <Text f={f} size={17} width={520}>
            Body text sits at 16 pixels with room to breathe. Buttons and labels
            use the same face at 14. Both faces are free on Google Fonts.
          </Text>
        </div>
      </div>
    </Page>
  )
}

/** The logo in colours that are not its own: what recolouring looks like. */
function recoloured(drawing: Composed): Composed {
  const wrong = ["#E0457B", "#F2B705", "#7A3FF2"]
  const p = drawing.palette
  const swap = (hex: string) =>
    hex === p.ink ? wrong[0] : hex === p.accent ? wrong[1] : wrong[2]
  return {
    ...drawing,
    palette: { bg: p.bg, ink: wrong[0], accent: wrong[1], glyph: wrong[2] },
    els: drawing.els.map((el) =>
      "color" in el && el.color ? { ...el, color: swap(el.color) } : el
    ),
  }
}

function donts(brand: Brand, f: Faces) {
  const bare = bareOf(brand.full)
  const [, , vw, vh] = bare.viewBox
  const side = Math.max(vw, vh) * 1.1
  const box: [number, number, number, number] = [
    (side - vw * 0.8) / 2,
    (side - vh * 0.8) / 2,
    vw * 0.8,
    vh * 0.8,
  ]
  const centre = `${side / 2} ${side / 2}`
  const square = (body: string) =>
    svgSource(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}"><rect width="${side}" height="${side}" fill="${TILE}"/>${body}</svg>`
    )
  const tiles: [string, string][] = [
    [
      "Do not stretch it",
      square(
        nested(
          bare,
          [box[0] - box[2] * 0.2, box[1], box[2] * 1.4, box[3]],
          "",
          undefined,
          true
        )
      ),
    ],
    ["Do not recolour it", square(nested(recoloured(bare), box))],
    ["Do not tilt it", square(nested(bare, box, "", `rotate(-12 ${centre})`))],
  ]
  const tile = u(250)
  return (
    <Page brand={brand} f={f} n={6} title="Keep it as it is drawn">
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {tiles.map(([title, src]) => (
          <div
            key={title}
            style={{ display: "flex", flexDirection: "column", gap: u(14) }}
          >
            <Picture src={src} width={tile} height={tile} />
            <Text f={f} size={15} strong>
              {title}
            </Text>
          </div>
        ))}
      </div>
    </Page>
  )
}

/** The six guide pages, in order. */
export function guidePages(brand: Brand, f: Faces) {
  return [
    cover(brand, f),
    theLogo(brand, f),
    versions(brand, f),
    colour(brand, f),
    type(brand, f),
    donts(brand, f),
  ]
}

/* The record of the check ------------------------------------------------ */

function Results({
  title,
  lines,
  f,
}: {
  title: string
  lines: Line[]
  f: Faces
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: u(8) }}>
      <Text f={f} size={13} strong>
        {title}
      </Text>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          borderTop: `${u(1)}px solid ${RULE}`,
          borderLeft: `${u(1)}px solid ${RULE}`,
        }}
      >
        {lines.map((line) => (
          <div
            key={line.what}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: u(8),
              width: "33.333%",
              padding: `${u(7)}px ${u(10)}px`,
              borderRight: `${u(1)}px solid ${RULE}`,
              borderBottom: `${u(1)}px solid ${RULE}`,
              fontSize: u(11),
            }}
          >
            <span>{line.what}</span>
            <span
              style={{
                fontWeight:
                  line.status === "available" || line.status === "taken"
                    ? f.strong.weight
                    : f.body.weight,
                color:
                  line.status === "available"
                    ? "#047857"
                    : line.status === "taken"
                      ? "#BE123C"
                      : INK,
              }}
            >
              {RESULT[line.status] ?? "Not confirmed"}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function recordPage(brand: Brand, report: CheckReport, f: Faces) {
  const { name, full } = brand
  const apps = report.apps?.matches.filter((app) => app.related) ?? []
  const address = `${SITE_URL.replace(/^https?:\/\/(www\.)?/, "")}/record/${report.id}`
  return (
    <div
      style={{
        width: PAGE_W,
        height: PAGE_H,
        display: "flex",
        background: PAPER,
        color: INK,
        fontFamily: f.body.family,
        fontWeight: f.body.weight,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: u(360),
          padding: u(60),
          borderRight: `${u(1)}px solid ${RULE}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: u(18) }}>
          <Picture
            src={drawn(compose(full, "icon"))}
            width={u(56)}
            height={u(56)}
          />
          <div style={{ display: "flex", height: u(20) }} />
          <Text f={f} size={13} strong>
            Record of a name check
          </Text>
          <div
            style={{
              display: "flex",
              fontFamily: f.heading.family,
              fontWeight: f.heading.weight,
              fontSize: u(60),
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
            }}
          >
            {name}
          </div>
          <Text f={f} size={16}>
            {`On ${when(report.created_at)}, ${statement(name, report)}`}
          </Text>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: u(10),
            paddingTop: u(18),
            borderTop: `${u(1)}px solid ${RULE}`,
          }}
        >
          <Text f={f} size={11} strong>
            Record
          </Text>
          <Text f={f} size={11}>
            {report.id}
          </Text>
          <Text f={f} size={11} strong>
            Open this record
          </Text>
          <Text f={f} size={11}>
            {address}
          </Text>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: u(28),
          padding: u(60),
        }}
      >
        <Results
          f={f}
          title="Website addresses"
          lines={ordered(
            report.domains.map((d) => ({
              what: d.domain.toLowerCase(),
              status: d.status,
            }))
          )}
        />
        <Results
          f={f}
          title="Usernames"
          lines={ordered(
            report.socials.map((s) => ({
              what: `@${s.handle} on ${platformName(s.platform)}`,
              status: s.status,
            }))
          )}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: u(6) }}>
          <Text f={f} size={13} strong>
            App stores
          </Text>
          <Text f={f} size={12}>
            {apps.length
              ? `${apps.length} app${apps.length === 1 ? "" : "s"} with a similar name doing the same job: ${apps.map((app) => app.title).join(", ")}.`
              : `No app on the App Store with ${name} or a name close to it doing the same job.`}
          </Text>
        </div>
        <div style={{ display: "flex", flex: 1 }} />
        <Text f={f} size={11} colour={QUIET}>
          Not confirmed means the registry or platform gave no clear answer at
          the time of the check. It is neither free nor taken.
        </Text>
      </div>
    </div>
  )
}

/** Pages drawn and bound into one PDF, A4 across. */
export async function pdfOf(
  pages: React.ReactElement[],
  f: Faces,
  title: string
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(title)
  doc.setProducer("UnclaimedbyAI")
  doc.setCreator("UnclaimedbyAI")
  // A4 is 297 by 210 mm: in points, 841.89 by 595.28.
  const width = 841.89
  const height = 595.28
  for (const element of pages) {
    const image = await doc.embedPng(await png(element, PAGE_W, PAGE_H, f))
    const page = doc.addPage([width, height])
    page.drawImage(image, { x: 0, y: 0, width, height })
  }
  return doc.save()
}
