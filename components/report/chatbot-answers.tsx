import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import type { AiVerdict } from "@/lib/result-mappers"
import { cn } from "@/lib/utils"

const VERDICTS: Record<
  AiVerdict,
  { label: string; text: string; badge: string }
> = {
  clean: {
    label: "Clean",
    text: "Nothing we found would be hard to compete with.",
    badge: "bg-green-600 text-white",
  },
  minor: {
    label: "Minor",
    text: "The name already means something, in a smaller way. Read the answers.",
    badge: "bg-yellow-500 text-black",
  },
  hard: {
    label: "Hard",
    text: "The name is already tied to something you would compete with.",
    badge: "bg-red-600 text-white",
  },
}

/** The check stores three levels, so words say it better than a number. */
function familiarity(confidence: number): {
  level: number
  label: string
  bar: string
} {
  if (confidence >= 70) {
    return { level: 3, label: "Knows it well", bar: "bg-destructive" }
  }
  if (confidence > 0)
    return { level: 2, label: "Faintly knows it", bar: "bg-amber-500" }
  return {
    level: 1,
    label: "Doesn't know it",
    bar: "bg-green-600 dark:bg-green-400",
  }
}

export default function ChatbotAnswers({
  rows,
  verdict,
  answered,
  chatbots,
}: {
  rows: CheckReport["ai"]
  verdict: AiVerdict
  answered: number
  chatbots?: CheckReport["chatbots"]
}) {
  if (!rows.length && chatbots === "locked") {
    return (
      <div className="space-y-3">
        <p className="max-w-prose text-sm text-muted-foreground">
          A free account asks ChatGPT, Claude and Perplexity whether this name
          already means something to them.
        </p>
        <Button asChild>
          <Link href="/auth">Sign up free</Link>
        </Button>
      </div>
    )
  }
  if (!rows.length && chatbots === "not_asked") {
    return (
      <p className="max-w-prose text-sm text-muted-foreground">
        The chatbots were not asked on this check. Check again to ask them.
      </p>
    )
  }
  const stated = answered > 0 || verdict === "hard"
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {stated ? (
          <Badge className={VERDICTS[verdict].badge}>
            {VERDICTS[verdict].label}
          </Badge>
        ) : null}
        <p className="text-sm text-muted-foreground">
          {stated
            ? VERDICTS[verdict].text
            : "No chatbot answered, so this says nothing about the name. Check again later."}
        </p>
      </div>
      <ul className="divide-y border-y">
        {rows.map((row, index) => {
          const [provider, ...rest] = (row.model ?? "Unknown model").split("/")
          const model = rest.join("/") || provider
          const confidence = row.collision_confidence
          const known =
            !row.error && typeof confidence === "number"
              ? familiarity(confidence)
              : null
          return (
            <li key={`${row.model ?? "unknown"}-${index}`} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="min-w-0 font-mono text-xs font-medium break-all">
                  {model}
                  {rest.length ? (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      {provider}
                    </span>
                  ) : null}
                </p>
                {known ? (
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span aria-hidden="true" className="flex gap-0.5">
                      {[1, 2, 3].map((step) => (
                        <span
                          key={step}
                          className={cn(
                            "block h-1.5 w-6",
                            step <= known.level ? known.bar : "bg-muted"
                          )}
                        />
                      ))}
                    </span>
                    {known.label}
                  </p>
                ) : null}
              </div>
              <p
                className={cn(
                  "mt-2 max-w-prose",
                  row.error && "text-muted-foreground"
                )}
              >
                {row.error
                  ? "We couldn't ask this model."
                  : (row.association ?? "No strong association.")}
              </p>
              {row.similar_brands?.length ? (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">
                    Names it says are close
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {row.similar_brands.map((brand) => (
                      <li
                        key={brand.name}
                        className="border bg-muted/50 px-2 py-1 text-xs"
                      >
                        <span className="font-medium">{brand.name}</span>
                        {brand.what ? (
                          <span className="text-muted-foreground">
                            {" "}
                            {brand.what}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
