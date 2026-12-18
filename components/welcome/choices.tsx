import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const SOURCES = [
  "Google",
  "A chatbot",
  "A friend",
  "X",
  "LinkedIn",
  "TikTok",
  "Somewhere else",
]
export const USES = [
  "Name a new business",
  "Name a product",
  "Check a name I have",
  "Name things for clients",
  "Watch my name",
]

export function Choices({
  legend,
  options,
  picked,
  onPick,
}: {
  legend: string
  options: string[]
  picked: string[]
  onPick: (value: string) => void
}) {
  return (
    <fieldset className="space-y-2 sm:space-y-3" data-field-avoid>
      <legend className="font-heading text-xl font-semibold sm:text-2xl">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = picked.includes(option)
          return (
            <Button
              key={option}
              type="button"
              variant="secondary"
              aria-pressed={on}
              onClick={() => onPick(option)}
              className={cn(
                "h-9 border px-3 sm:h-11 sm:px-4",
                on
                  ? "border-primary bg-primary text-primary-foreground hover:text-primary"
                  : "border-border bg-background text-foreground hover:border-primary/50 hover:text-primary"
              )}
            >
              {option}
            </Button>
          )
        })}
      </div>
    </fieldset>
  )
}

export const toggled = (list: string[], value: string) =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value]
