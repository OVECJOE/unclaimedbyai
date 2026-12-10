// What is printed on paper: the open pages the court stands on.
import { COURT } from "./palette"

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
