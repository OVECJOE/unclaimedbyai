import { Button } from "@/components/ui/button"
import type { CheckReport } from "@/lib/api"
import { botUsername, createBotUrl } from "@/lib/telegram"

/** One tap from a checked name to a Telegram bot carrying it. */
export default function TelegramStrip({
  name,
  report,
}: {
  name: string
  report: CheckReport
}) {
  const username = botUsername(name)
  const url = username ? createBotUrl(username, name) : null
  const taken = report.socials.some(
    (social) => social.platform === "telegrambot" && social.status === "taken"
  )
  if (!url || taken) return null
  return (
    <section className="px-4 pb-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border bg-card p-5 sm:p-6">
        <div className="space-y-1">
          <p className="font-heading text-xl">Making a Telegram bot?</p>
          <p className="text-sm text-muted-foreground">
            Start <span className="font-mono break-all">@{username}</span>.
            Telegram tells you there if the username is free.
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={url} target="_blank" rel="noopener noreferrer">
            Create this bot
          </a>
        </Button>
      </div>
    </section>
  )
}
