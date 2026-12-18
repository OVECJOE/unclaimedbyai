import { SocialIcon } from "@/components/dashboard/social-icons"
import type { CheckReport } from "@/lib/api"
import { LINK_ONLY, profileUrl, platformName } from "@/lib/platforms"
import { createBotUrl } from "@/lib/telegram"
import { cn } from "@/lib/utils"

const LINK = "font-medium text-primary underline underline-offset-4"

// A lookup that saw no account cannot promise the handle can be taken.
const SEEN_ONLY = new Set(["instagram", "tiktok", "threads", "reddit"])

export default function HandleList({
  name,
  socials,
}: {
  name: string
  socials: CheckReport["socials"]
}) {
  // Free ones first: they are what there is to act on.
  const order = (status: string) =>
    status === "available" ? 0 : status === "taken" ? 2 : 1
  const sorted = [...socials].sort((a, b) => order(a.status) - order(b.status))

  const botUrl = (social: CheckReport["socials"][number]) =>
    social.platform === "telegrambot" && social.status !== "taken"
      ? createBotUrl(`${social.handle}bot`, name)
      : null

  return (
    <>
      <ul className="grid gap-px bg-border sm:grid-cols-2">
        {sorted.map((social) => {
          const free = social.status === "available"
          const taken = social.status === "taken"
          const create = botUrl(social)
          const url = create ?? profileUrl(social.platform, social.handle)
          return (
            <li
              key={social.platform}
              className="flex items-center gap-3 bg-card px-4 py-3 sm:px-5 last:odd:sm:col-span-2"
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center border",
                  free
                    ? "border-green-600/40 bg-green-600/10 text-green-800 dark:border-green-400/40 dark:bg-green-400/10 dark:text-green-400"
                    : "text-muted-foreground"
                )}
              >
                <SocialIcon platform={social.platform} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">
                  {platformName(social.platform)}
                </span>
                <span className="block truncate font-mono text-xs text-muted-foreground">
                  @{social.handle}
                  {social.platform === "telegrambot" ? "bot" : ""}
                </span>
              </span>
              <span className="shrink-0 text-right text-sm">
                {free ? (
                  <span className="font-semibold text-green-700 dark:text-green-400">
                    {SEEN_ONLY.has(social.platform)
                      ? "No account found"
                      : "Free"}
                  </span>
                ) : (
                  <>
                    <span className="block text-xs text-muted-foreground">
                      {taken
                        ? "Taken"
                        : LINK_ONLY.includes(social.platform)
                          ? "We can’t check this site"
                          : "Not confirmed"}
                    </span>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn("inline-block py-1 text-xs", LINK)}
                      >
                        {create
                          ? "Create this bot"
                          : taken
                            ? "See who has it"
                            : "Check it yourself"}
                        <span className="sr-only">
                          {" "}
                          on {platformName(social.platform)}
                        </span>
                      </a>
                    ) : null}
                  </>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      {socials.some(botUrl) ? (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Telegram tells you whether the bot username is free when you create
          it.
        </p>
      ) : null}
      {socials.some(
        (s) => SEEN_ONLY.has(s.platform) && s.status === "available"
      ) ? (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
          &ldquo;No account found&rdquo; is not a promise that the handle can be
          registered.
        </p>
      ) : null}
    </>
  )
}
