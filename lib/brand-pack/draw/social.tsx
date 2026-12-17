/**
 * The social set as files: the same pieces the page shows, at each
 * platform's own size. Every one is made of the brand's parts (its ground,
 * its wide logo, its symbol in its own colours and its heading face), laid
 * out the way the previews lay them out.
 */
/* eslint-disable @next/next/no-img-element */
import "server-only"
import {
  fit,
  launchSize,
  paletteOf,
  symbol,
  wordmark,
  type Box,
  type Ground,
} from "@/lib/brand-pack/art-parts"
import { drawn, png, type Faces } from "@/lib/brand-pack/draw/kit"
import { compose, type Composed, type Logo } from "@/lib/wordmark"

function Placed({
  drawing,
  box,
  align = "start",
}: {
  drawing: Composed
  box: Box
  align?: "start" | "middle" | "end"
}) {
  const [x, y, w, h] = fit(drawing, box, align)
  return (
    <img
      src={drawn(drawing)}
      width={w}
      height={h}
      alt=""
      style={{ position: "absolute", left: x, top: y }}
    />
  )
}

function Ground({
  width,
  height,
  colour,
  children,
}: {
  width: number
  height: number
  colour: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        position: "relative",
        background: colour,
      }}
    >
      {children}
    </div>
  )
}

/** A line of text set at a point, the way SVG text is: centred on x when
 *  asked, with its baseline near y. */
function Line({
  x,
  y,
  width,
  size,
  colour,
  family,
  weight,
  centre,
  children,
}: {
  x: number
  y: number
  width: number
  size: number
  colour: string
  family: string
  weight: number
  centre?: boolean
  children: string
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: centre ? x - width / 2 : x,
        top: y - size,
        width,
        display: "flex",
        justifyContent: centre ? "center" : "flex-start",
        fontFamily: family,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.2,
        color: colour,
      }}
    >
      {children}
    </div>
  )
}

export function banner(
  full: Logo,
  width: number,
  height: number,
  ground: Ground
) {
  const p = paletteOf(full, ground)
  const left = width * 0.07
  const logoH = height * (height / width > 0.4 ? 0.2 : 0.3)
  const mark = height * 0.62
  return (
    <Ground width={width} height={height} colour={p.bg}>
      <Placed
        drawing={symbol(full, ground)}
        box={[width - left - mark, (height - mark) / 2, mark, mark]}
        align="end"
      />
      <Placed
        drawing={wordmark(full, ground)}
        box={[left, height / 2 - logoH / 2, width * 0.42, logoH]}
      />
    </Ground>
  )
}

export type PostKind = "logo" | "launch" | "symbol"

export function post(full: Logo, kind: PostKind, domain: string, f: Faces) {
  const size = 1080
  const ground: Ground = kind === "logo" ? "light" : "dark"
  const p = paletteOf(full, ground)
  return (
    <Ground width={size} height={size} colour={p.bg}>
      {kind === "logo" ? (
        <Placed
          drawing={compose(full, "compact", 1)}
          box={[0, 0, size, size]}
          align="middle"
        />
      ) : kind === "launch" ? (
        <>
          <Placed drawing={symbol(full, ground)} box={[90, 90, 150, 150]} />
          <div
            style={{
              position: "absolute",
              left: 90,
              top: 400,
              width: 900,
              height: 590,
              display: "flex",
              justifyContent: "flex-end",
              color: p.ink,
              fontFamily: f.heading.family,
              fontWeight: f.heading.weight,
              flexDirection: "column",
              fontSize: launchSize(domain),
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            <span>{domain}</span>
            <span>is live.</span>
          </div>
        </>
      ) : (
        <Placed
          drawing={symbol(full, ground)}
          box={[240, 240, 600, 600]}
          align="middle"
        />
      )}
    </Ground>
  )
}

export function story(full: Logo, name: string, domain: string, f: Faces) {
  const p = paletteOf(full, "dark")
  return (
    <Ground width={1080} height={1920} colour={p.bg}>
      <Placed
        drawing={symbol(full, "dark")}
        box={[340, 560, 400, 400]}
        align="middle"
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 1030,
          width: 960,
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          color: p.ink,
          fontFamily: f.heading.family,
          fontWeight: f.heading.weight,
          fontSize: 150,
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        {name}
      </div>
      <Line
        x={540}
        y={1760}
        width={1000}
        size={44}
        colour={p.ink}
        family={f.body.family}
        weight={f.body.weight}
        centre
      >
        {domain}
      </Line>
    </Ground>
  )
}

export function linkCard(full: Logo, domain: string, f: Faces) {
  const p = full.palette
  return (
    <Ground width={1200} height={630} colour={p.bg}>
      <Placed
        drawing={wordmark(full, "light")}
        box={[200, 215, 800, 150]}
        align="middle"
      />
      <Line
        x={600}
        y={470}
        width={1100}
        size={34}
        colour={p.ink}
        family={f.body.family}
        weight={f.body.weight}
        centre
      >
        {domain}
      </Line>
    </Ground>
  )
}

/** A square profile picture: the app icon, which already fills its tile. */
export function avatar(full: Logo, size: number) {
  return (
    <img src={drawn(compose(full, "icon"))} width={size} height={size} alt="" />
  )
}

/** Every social file, by its path in the pack. */
export async function socialFiles(
  full: Logo,
  name: string,
  domain: string,
  f: Faces
): Promise<[string, Uint8Array][]> {
  const jobs: [string, React.ReactElement, number, number][] = [
    ["social/x-header.png", banner(full, 1500, 500, "dark"), 1500, 500],
    ["social/x-profile-picture.png", avatar(full, 400), 400, 400],
    [
      "social/instagram-post-1-logo.png",
      post(full, "logo", domain, f),
      1080,
      1080,
    ],
    [
      "social/instagram-post-2-launch.png",
      post(full, "launch", domain, f),
      1080,
      1080,
    ],
    [
      "social/instagram-post-3-symbol.png",
      post(full, "symbol", domain, f),
      1080,
      1080,
    ],
    ["social/instagram-story.png", story(full, name, domain, f), 1080, 1920],
    ["social/instagram-profile-picture.png", avatar(full, 320), 320, 320],
    ["social/linkedin-banner.png", banner(full, 1584, 396, "light"), 1584, 396],
    ["social/linkedin-company-logo.png", avatar(full, 300), 300, 300],
    ["social/link-preview.png", linkCard(full, domain, f), 1200, 630],
  ]
  const out: [string, Uint8Array][] = []
  for (const [file, element, width, height] of jobs) {
    out.push([file, await png(element, width, height, f)])
  }
  return out
}
