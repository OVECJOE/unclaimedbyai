import { cn } from "@/lib/utils"

type Line = { from: "me" | "bot"; text: string; good?: boolean }

/** A phone with the bot's chat in it: a name goes in, the answers come back. */
export default function TelegramPhone({
  name,
  lines,
  className,
}: {
  name: string
  lines: Line[]
  className?: string
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[17rem] rounded-[2.25rem] border-[6px] border-foreground bg-foreground shadow-xl shadow-primary/20",
        className
      )}
    >
      <div className="overflow-hidden rounded-[1.75rem] bg-background">
        <div className="flex items-center gap-2.5 border-b bg-card px-4 py-3">
          <span className="grid size-8 place-items-center rounded-full bg-primary font-heading text-sm text-primary-foreground">
            U
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Unclaimed</span>
            <span className="block text-[0.6875rem] text-muted-foreground">
              bot
            </span>
          </span>
        </div>
        <div className="flex min-h-[22rem] flex-col gap-2 bg-muted/50 p-3">
          {lines.map((line, index) => (
            <p
              key={index}
              className={cn(
                "max-w-[85%] rounded-2xl px-3 py-2 text-[0.8125rem] leading-snug",
                line.from === "me"
                  ? "self-end rounded-br-sm bg-primary text-primary-foreground"
                  : "self-start rounded-bl-sm border bg-card",
                line.good && "text-green-700 dark:text-green-400"
              )}
            >
              {line.text}
            </p>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t bg-card px-3 py-2.5">
          <span className="flex-1 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
            Send a name or an idea
          </span>
        </div>
      </div>
      <span className="sr-only">{name}</span>
    </div>
  )
}
