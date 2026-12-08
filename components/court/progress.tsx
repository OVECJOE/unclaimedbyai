// Where the case is on its seven steps, readable in one glance.
import { STEPS } from "./labels"

export default function CourtProgress({ step }: { step: number }) {
  const done = step >= STEPS.length
  return (
    <div aria-label="Progress of the case" className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {done ? (
          <span className="font-semibold text-foreground">
            All seven steps done
          </span>
        ) : (
          <>
            Step {step + 1} of {STEPS.length}:{" "}
            <span className="font-semibold text-foreground">{STEPS[step]}</span>
          </>
        )}
      </p>
      <ol className="grid grid-cols-7 gap-1">
        {STEPS.map((label, index) => {
          const state = index < step ? "done" : index === step ? "now" : "next"
          return (
            <li
              key={label}
              aria-current={state === "now" ? "step" : undefined}
              className="min-w-0 space-y-1.5"
            >
              <span
                className={`block h-1.5 ${
                  state === "done"
                    ? "bg-primary"
                    : state === "now"
                      ? "bg-primary/40"
                      : "bg-border"
                }`}
              />
              <span
                className={`hidden truncate text-[0.6875rem] tracking-widest uppercase sm:block ${
                  state === "now"
                    ? "font-semibold text-primary"
                    : state === "done"
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
              <span className="sr-only">
                {label},{" "}
                {state === "done"
                  ? "done"
                  : state === "now"
                    ? "now"
                    : "still to come"}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
