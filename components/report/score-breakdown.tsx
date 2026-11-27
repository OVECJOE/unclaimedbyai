import type { CheckReport } from "@/lib/api"

const PILLARS = [
  { type: "domain", label: "Domains", weight: 40, href: "#domains" },
  { type: "social", label: "Social handles", weight: 30, href: "#handles" },
  {
    type: "ai_association",
    label: "AI and App Store",
    weight: 30,
    href: "#chatbots",
  },
]

export default function ScoreBreakdown({
  pillars,
}: {
  pillars: CheckReport["pillars"]
}) {
  return (
    <ul className="space-y-3">
      {PILLARS.map((item) => {
        const pillar = pillars.find((p) => p.pillar_type === item.type)
        if (!pillar) return null
        return (
          <li key={item.type}>
            <a href={item.href} className="group block">
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className="group-hover:text-primary">
                  {item.label}
                  <span className="text-xs text-muted-foreground">
                    {" "}
                    · {item.weight}% of the score
                  </span>
                </span>
                <span className="font-semibold tabular-nums">
                  {Math.round(pillar.score)}
                </span>
              </span>
              <span aria-hidden="true" className="mt-1 block h-1.5 bg-muted">
                <span
                  className="block h-full bg-primary"
                  style={{ width: `${pillar.score}%` }}
                />
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
