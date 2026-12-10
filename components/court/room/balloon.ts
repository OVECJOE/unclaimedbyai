// One outline for a comic speech balloon: a box with gently swollen sides and a
// short, curved tail flicked toward whoever is talking.
export function balloon(w: number, h: number, tip: { x: number; y: number }) {
  // A one-line balloon is low: rounder ends and flatter sides, or the swell
  // pinches into a point.
  const r = Math.min(28, h * 0.36)
  const swell = Math.min(7, (h - 2 * r) * 0.18)
  const base = Math.max(r + 24, Math.min(w - r - 24, tip.x))
  const drop = tip.y - h
  const f = (v: number) => v.toFixed(1)
  return [
    `M${r} 0`,
    `Q${f(w / 2)} -8 ${f(w - r)} 0`,
    `Q${f(w)} 0 ${f(w)} ${r}`,
    `Q${f(w + swell)} ${f(h / 2)} ${f(w)} ${f(h - r)}`,
    `Q${f(w)} ${f(h)} ${f(w - r)} ${f(h)}`,
    `L${f(base + 20)} ${f(h)}`,
    `Q${f(base + 14)} ${f(h + drop * 0.6)} ${f(tip.x)} ${f(tip.y)}`,
    `Q${f(base - 12)} ${f(h + drop * 0.55)} ${f(base - 20)} ${f(h)}`,
    `L${r} ${f(h)}`,
    `Q0 ${f(h)} 0 ${f(h - r)}`,
    `Q${f(-swell)} ${f(h / 2)} 0 ${f(r)}`,
    `Q0 0 ${r} 0Z`,
  ].join("")
}
