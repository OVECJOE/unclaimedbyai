import { HugeiconsIcon } from "@hugeicons/react"
import {
  AiChat02Icon,
  Cancel01Icon,
  ChatGptIcon,
  CheckmarkCircle02Icon,
  ClaudeIcon,
  GithubIcon,
  InstagramIcon,
  Mail01Icon,
  NewTwitterIcon,
  TiktokIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { cn } from "@/lib/utils"

/** The tinted stage every picture sits on. */
export function Stage({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("border bg-sidebar p-5 sm:p-8", className)}>
      {children}
    </div>
  )
}

export function Status({ free, label }: { free: boolean; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold",
        free
          ? "bg-green-600/10 text-green-700 dark:text-green-400"
          : "bg-red-600/10 text-red-700 dark:text-red-400"
      )}
    >
      <HugeiconsIcon
        icon={free ? CheckmarkCircle02Icon : Cancel01Icon}
        className="size-3.5"
      />
      {label ?? (free ? "Free" : "Taken")}
    </span>
  )
}

const DOMAINS = [
  { tld: ".com", free: false },
  { tld: ".ai", free: true },
  { tld: ".io", free: true },
  { tld: ".co", free: true },
]

/** Four website addresses for one name, the free ones standing out. */
export function DomainTiles({ name = "vantis" }: { name?: string }) {
  return (
    <Stage>
      <GsapReveal stagger={0.1} className="grid grid-cols-2 gap-3">
        {DOMAINS.map((domain) => (
          <div
            key={domain.tld}
            data-reveal
            className={cn(
              "flex flex-col items-start gap-4 border bg-background p-4 sm:p-5",
              domain.free && "border-green-600/40"
            )}
          >
            <span
              className={cn(
                "font-heading text-5xl leading-none",
                !domain.free && "text-muted-foreground/60"
              )}
            >
              {domain.tld}
            </span>
            <span
              className={cn(
                "max-w-full truncate text-sm",
                !domain.free && "text-muted-foreground line-through"
              )}
            >
              {name}
              {domain.tld}
            </span>
            <Status free={domain.free} />
          </div>
        ))}
      </GsapReveal>
    </Stage>
  )
}

const PLATFORMS = [
  { icon: NewTwitterIcon, name: "X", free: true },
  { icon: InstagramIcon, name: "Instagram", free: true },
  { icon: TiktokIcon, name: "TikTok", free: false },
  { icon: GithubIcon, name: "GitHub", free: true },
  { icon: YoutubeIcon, name: "YouTube", free: true },
]

/** One username, five platforms. */
export function UsernameList({ name = "vantis" }: { name?: string }) {
  return (
    <Stage>
      <GsapReveal stagger={0.08} className="space-y-2.5">
        {PLATFORMS.map((platform) => (
          <div
            key={platform.name}
            data-reveal
            className="flex items-center gap-4 border bg-background p-3 sm:p-4"
          >
            <span className="flex size-11 shrink-0 items-center justify-center bg-primary/10 text-primary">
              <HugeiconsIcon icon={platform.icon} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{platform.name}</span>
              <span className="block truncate text-sm text-muted-foreground">
                @{name}
              </span>
            </span>
            <Status free={platform.free} />
          </div>
        ))}
      </GsapReveal>
    </Stage>
  )
}

const ANSWERS = [
  {
    icon: ChatGptIcon,
    bot: "ChatGPT",
    text: "I'm not aware of a company called Vantis.",
    clear: true,
  },
  {
    icon: ClaudeIcon,
    bot: "Claude",
    text: "I don't have reliable information about that name.",
    clear: true,
  },
  {
    icon: AiChat02Icon,
    bot: "Perplexity",
    text: "Vantis is a payments app for freelancers, based in Austin.",
    clear: false,
  },
]

/** What the chatbots say when asked cold about a name. */
export function ChatAnswers() {
  return (
    <Stage>
      <GsapReveal stagger={0.18} className="space-y-3">
        <div data-reveal className="flex justify-end">
          <p className="bg-primary px-4 py-2.5 text-primary-foreground">
            What is Vantis?
          </p>
        </div>
        {ANSWERS.map((answer) => (
          <div key={answer.bot} data-reveal className="flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center border bg-background">
              <HugeiconsIcon icon={answer.icon} className="size-4" />
            </span>
            <div className="min-w-0 flex-1 space-y-2 border bg-background p-3.5 sm:p-4">
              <p className="text-xs font-semibold text-muted-foreground">
                {answer.bot}
              </p>
              <p>{answer.text}</p>
              <Status
                free={answer.clear}
                label={answer.clear ? "Clear" : "Already someone's"}
              />
            </div>
          </div>
        ))}
      </GsapReveal>
    </Stage>
  )
}

const APPS = [
  { title: "Vantis", note: "Finance", tag: "Same name", taken: true, hue: 262 },
  {
    title: "Vantiz: Budget Planner",
    note: "Productivity",
    tag: "Look-alike",
    taken: false,
    hue: 28,
  },
  {
    title: "Vantis Fitness",
    note: "Health",
    tag: "Look-alike",
    taken: false,
    hue: 160,
  },
]

/** App Store matches, listed the way a store lists them. */
export function AppMatches() {
  return (
    <Stage>
      <GsapReveal stagger={0.12} className="space-y-2.5">
        {APPS.map((app) => (
          <div
            key={app.title}
            data-reveal
            className="flex items-center gap-4 border bg-background p-3 sm:p-4"
          >
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-[22%] font-heading text-3xl text-white"
              style={{ backgroundColor: `oklch(0.55 0.17 ${app.hue})` }}
            >
              {app.title.charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{app.title}</span>
              <span className="block text-sm text-muted-foreground">
                {app.note}
              </span>
            </span>
            <span
              className={cn(
                "shrink-0 px-2 py-1 text-xs font-semibold",
                app.taken
                  ? "bg-red-600/10 text-red-700 dark:text-red-400"
                  : "bg-amber-500/15 text-amber-800 dark:text-amber-400"
              )}
            >
              {app.tag}
            </span>
          </div>
        ))}
      </GsapReveal>
    </Stage>
  )
}

const CANDIDATES = ["Chordly", "Lessonbird", "Metronest", "Recitaly"]

/** A sentence about an idea above, names with a free .com below. */
export function IdeaToNames() {
  return (
    <Stage className="space-y-4">
      <GsapReveal y={16}>
        <div className="border bg-background p-4 sm:p-5">
          <p className="text-xs font-semibold text-muted-foreground">
            Your idea
          </p>
          <p className="mt-1.5 font-heading text-2xl leading-snug">
            A booking page for independent music teachers, with lesson reminders
          </p>
        </div>
      </GsapReveal>
      <GsapReveal stagger={0.1} className="grid gap-2.5 sm:grid-cols-2">
        {CANDIDATES.map((name) => (
          <div
            key={name}
            data-reveal
            className="flex items-center justify-between gap-3 border bg-background p-4"
          >
            <span className="font-heading text-3xl leading-none">{name}</span>
            <Status free label=".com free" />
          </div>
        ))}
      </GsapReveal>
    </Stage>
  )
}

const WATCHED = [
  { domain: "vantis.ai", free: true },
  { domain: "vantis.co", free: true },
  { domain: "vantis.io", free: false },
]

/** The email that arrives when a watched name changes. */
export function AlertCard() {
  return (
    <Stage>
      <GsapReveal y={20}>
        <div className="border bg-background">
          <div className="flex items-center gap-3 border-b p-4">
            <span className="flex size-10 shrink-0 items-center justify-center bg-primary text-primary-foreground">
              <HugeiconsIcon icon={Mail01Icon} className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">UnclaimedbyAI</span>
              <span className="block text-xs text-muted-foreground">
                just now
              </span>
            </span>
          </div>
          <div className="space-y-3 p-5">
            <p className="font-heading text-3xl leading-tight">
              vantis.io was just registered
            </p>
            <p className="text-muted-foreground">
              A name on your watchlist changed. Your other options are still
              free for now.
            </p>
            <ul className="divide-y border text-sm">
              {WATCHED.map((row) => (
                <li
                  key={row.domain}
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <span>{row.domain}</span>
                  <Status free={row.free} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GsapReveal>
    </Stage>
  )
}
