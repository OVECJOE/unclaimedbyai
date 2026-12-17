"use client"

/**
 * Brand artwork composed from a logo: banners, posts and a story. Each is one
 * SVG at the platform's real size, so what the page shows is the file the
 * pack holds.
 *
 * Every piece is made of the brand's own parts: its ground, its wide logo,
 * its symbol in its own colours and its heading face. A dark piece uses the
 * reversed palette, the same one the reversed logo uses.
 */
import { part } from "@/components/report/wordmark"
import { reverse } from "@/lib/wordmark/colour"
import { compose, type Composed, type Logo } from "@/lib/wordmark"
import { cn } from "@/lib/utils"

export type Ground = "light" | "dark"

type Box = [number, number, number, number]

/** A drawing placed into a box of the artwork, keeping its proportions. */
function Placed({
  drawing,
  box,
  align = "start",
}: {
  drawing: Composed
  box: Box
  align?: "start" | "middle" | "end"
}) {
  const [x, y, w, h] = box
  const ax = align === "start" ? "xMin" : align === "end" ? "xMax" : "xMid"
  return (
    <svg
      x={x}
      y={y}
      width={w}
      height={h}
      viewBox={drawing.viewBox.join(" ")}
      preserveAspectRatio={`${ax}YMid meet`}
      overflow="visible"
    >
      {drawing.els.map((el, index) => part(el, drawing, index))}
    </svg>
  )
}

function paletteOf(full: Logo, ground: Ground) {
  return ground === "dark" ? reverse(full.palette) : full.palette
}

/** The wide logo with no ground of its own. */
function wordmark(full: Logo, ground: Ground): Composed {
  const drawing = compose(full, ground === "dark" ? "reversed" : "wide", 3)
  return { ...drawing, els: drawing.els.slice(1) }
}

/** The symbol alone, in its own colours, with no tile. */
function symbol(full: Logo, ground: Ground): Composed {
  const icon = compose(full, "icon")
  return {
    ...icon,
    els: icon.els.slice(1),
    palette: { ...paletteOf(full, ground), glyph: icon.palette.glyph },
  }
}

function Art({
  full,
  width,
  height,
  label,
  className,
  children,
}: {
  full: Logo
  width: number
  height: number
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("block w-full", className)}
      role="img"
      aria-label={`${full.name} ${label}, ${width} by ${height}`}
    >
      {children}
    </svg>
  )
}

/** A wide banner: the logo at the left, the symbol large at the right, and
 *  the address along the foot. */
export function Banner({
  full,
  width,
  height,
  ground = "light",
  domain,
  className,
}: {
  full: Logo
  width: number
  height: number
  ground?: Ground
  domain?: string
  className?: string
}) {
  const p = paletteOf(full, ground)
  const left = width * 0.07
  // A tall banner can carry a bigger logo than a thin strip.
  const logoH = height * (height / width > 0.4 ? 0.2 : 0.3)
  const mark = height * 0.62
  return (
    <Art
      full={full}
      width={width}
      height={height}
      label="banner"
      className={className}
    >
      <rect width={width} height={height} fill={p.bg} />
      <Placed
        drawing={symbol(full, ground)}
        box={[width - left - mark, (height - mark) / 2, mark, mark]}
        align="end"
      />
      <Placed
        drawing={wordmark(full, ground)}
        box={[left, height / 2 - logoH / 2, width * 0.42, logoH]}
      />
      {domain ? (
        <text
          x={left}
          y={height * 0.88}
          fill={p.ink}
          fontSize={Math.max(height * 0.05, 18)}
          fontFamily="var(--b-body)"
        >
          {domain}
        </text>
      ) : null}
    </Art>
  )
}

/** Words set in the brand's heading face, wrapped to a width. */
function Words({
  box,
  size,
  colour,
  children,
}: {
  box: Box
  size: number
  colour: string
  children: React.ReactNode
}) {
  const [x, y, w, h] = box
  return (
    <foreignObject x={x} y={y} width={w} height={h}>
      <p
        style={{
          color: colour,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          fontFamily: "var(--b-heading)",
          margin: 0,
          display: "flex",
          alignItems: "flex-end",
          height: "100%",
          overflowWrap: "anywhere",
        }}
      >
        {children}
      </p>
    </foreignObject>
  )
}

export type PostKind = "logo" | "launch" | "symbol"

/** A square post, 1080 by 1080. */
export function Post({
  full,
  kind,
  domain,
  className,
}: {
  full: Logo
  kind: PostKind
  domain: string
  className?: string
}) {
  const size = 1080
  const ground: Ground = kind === "logo" ? "light" : "dark"
  const p = paletteOf(full, ground)
  return (
    <Art
      full={full}
      width={size}
      height={size}
      label={`${kind} post`}
      className={className}
    >
      <rect width={size} height={size} fill={p.bg} />
      {kind === "logo" ? (
        <Placed
          drawing={compose(full, "compact", 1)}
          box={[0, 0, size, size]}
          align="middle"
        />
      ) : kind === "launch" ? (
        <>
          <Placed drawing={symbol(full, ground)} box={[90, 90, 150, 150]} />
          <Words box={[90, 400, 900, 590]} size={140} colour={p.ink}>
            {domain} is live.
          </Words>
        </>
      ) : (
        <Placed
          drawing={symbol(full, ground)}
          box={[240, 240, 600, 600]}
          align="middle"
        />
      )}
    </Art>
  )
}

/** A story, 1080 by 1920: the symbol, the name in the heading face, and the
 *  address at the foot. */
export function Story({
  full,
  name,
  domain,
  className,
}: {
  full: Logo
  /** The name as the brand writes it. */
  name: string
  domain: string
  className?: string
}) {
  const p = paletteOf(full, "dark")
  return (
    <Art
      full={full}
      width={1080}
      height={1920}
      label="story"
      className={className}
    >
      <rect width={1080} height={1920} fill={p.bg} />
      <Placed
        drawing={symbol(full, "dark")}
        box={[340, 560, 400, 400]}
        align="middle"
      />
      <foreignObject x={60} y={1030} width={960} height={220}>
        <p
          style={{
            color: p.ink,
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            fontFamily: "var(--b-heading)",
            margin: 0,
            textAlign: "center",
          }}
        >
          {name}
        </p>
      </foreignObject>
      <text
        x={540}
        y={1760}
        textAnchor="middle"
        fill={p.ink}
        fontSize={44}
        fontFamily="var(--b-body)"
      >
        {domain}
      </text>
    </Art>
  )
}

/** The picture shown when the site is shared, 1200 by 630: the wide logo
 *  centred and large, the address under it. */
export function LinkCard({
  full,
  domain,
  className,
}: {
  full: Logo
  domain: string
  className?: string
}) {
  const p = full.palette
  return (
    <Art
      full={full}
      width={1200}
      height={630}
      label="link preview"
      className={className}
    >
      <rect width={1200} height={630} fill={p.bg} />
      <Placed
        drawing={wordmark(full, "light")}
        box={[200, 215, 800, 150]}
        align="middle"
      />
      <text
        x={600}
        y={470}
        textAnchor="middle"
        fill={p.ink}
        fontSize={34}
        fontFamily="var(--b-body)"
      >
        {domain}
      </text>
    </Art>
  )
}
