// What is printed on paper: the open pages and the board of the case file.
import { COURT, type Palette } from "./palette"

let C: Palette

/** Set before anything is drawn. */
export function use(p: Palette) {
  C = p
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return [c, c.getContext("2d")!] as const
}

// The court floor, printed on the open book: marble laid in two tones, and a
// velvet runner down the middle where the pages meet.
export function page(side: "left" | "right") {
  const [c, g] = canvas(768, 1050)
  g.scale(0.75, 0.75)
  let seed = side === "left" ? 7 : 31
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let x = 0; x < 1024; x += 146) {
    for (let y = 0; y < 1400; y += 146) {
      g.fillStyle = COURT.floor[(((x + y) / 146) % 2) | 0]!
      g.fillRect(x, y, 146, 146)
      g.save()
      g.beginPath()
      g.rect(x, y, 146, 146)
      g.clip()
      g.strokeStyle = COURT.vein
      for (let v = 0; v < 2; v++) {
        g.globalAlpha = 0.16 + next() * 0.22
        g.lineWidth = 1 + next() * 2
        g.beginPath()
        let px = x + next() * 146
        let py = y
        g.moveTo(px, py)
        while (py < y + 146)
          g.lineTo((px += (next() - 0.35) * 40), (py += 14 + next() * 22))
        g.stroke()
      }
      g.restore()
      g.globalAlpha = 0.7
      g.strokeStyle = COURT.gold
      g.lineWidth = 1.5
      g.strokeRect(x, y, 146, 146)
      g.globalAlpha = 1
    }
  }
  const runner = (from: number, width: number, colour: string) => {
    g.fillStyle = colour
    g.fillRect(side === "left" ? 1024 - from - width : from, 0, width, 1400)
  }
  runner(0, 110, COURT.runner)
  runner(82, 10, COURT.gold)
  return c
}

// The board of the case file, repainted while it lies shut: paper, then the
// landing page's letter field, then the title.
export function cover(
  c: HTMLCanvasElement,
  field: HTMLCanvasElement,
  title: string,
  idea: string,
  heading: string
) {
  const g = c.getContext("2d")!
  g.setTransform(c.width / 1480, 0, 0, c.height / 1000, 0, 0)
  g.fillStyle = C.paper
  g.fillRect(0, 0, 1480, 1000)
  g.drawImage(field, 0, 0, 1480, 1000)
  g.strokeStyle = C.accent
  g.lineWidth = 3
  g.strokeRect(46, 46, 1388, 908)
  g.textAlign = "center"
  g.fillStyle = C.ink
  g.font = `400 156px ${heading}`
  g.fillText(title, 740, 460)
  // The idea on trial, in the founder's words, on as many as three lines.
  g.fillStyle = C.ink
  g.font = `400 60px ${heading}`
  const lines = [""]
  for (const word of idea.split(/\s+/)) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (lines.at(-1) && g.measureText(next).width > 860) lines.push(word)
    else lines[lines.length - 1] = next
  }
  if (lines.length > 3) {
    lines.length = 3
    lines[2] += "…"
  }
  lines.forEach((line, i) => g.fillText(line, 740, 560 + i * 68))
}
