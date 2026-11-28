import type { CheckReport } from "@/lib/api"

const PILLARS = [
  { type: "domain", label: "Web addresses", weight: 50 },
  { type: "social", label: "Usernames", weight: 30 },
  {
    type: "ai_association",
    label: "Chatbots and App Store",
    weight: 20,
  },
]

export default function ScoreBreakdown({
  pillars,
}: {
  pillars: CheckReport["pillars"]
}) {
  const judged = pillars.some((p) => p.pillar_type === "ai_association")
  return (
    <ul className="space-y-3">
      {PILLARS.map((item) => {
        const pillar = pillars.find((p) => p.pillar_type === item.type)
        if (!pillar) return null
        return (
          <li key={item.type}>
            <div>
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  {item.label}
                  <span className="block text-xs text-muted-foreground">
                    counts for{" "}
                    {Math.round(
                      judged ? item.weight : (item.weight / 80) * 100
                    )}
                    %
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
            </div>
          </li>
        )
      })}
      {judged ? null : (
        <li className="text-sm text-muted-foreground">
          Partial score: chatbots are not counted yet.
        </li>
      )}
    </ul>
  )
}
