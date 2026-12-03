import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ChatState, ReportView, Tone } from "@/lib/report-view"
import { cn } from "@/lib/utils"

export type ReportTab = "domains" | "handles" | "apps" | "chatbots"

const WORD: Record<Tone, string> = {
  good: "text-green-700 dark:text-green-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-destructive",
  none: "text-muted-foreground",
}

const CHAT_WORD: Record<ChatState, string> = {
  locked: "Locked",
  skipped: "Not asked",
  unsure: "Unsure",
  known: "Known",
  faint: "Vaguely",
  similar: "Lookalike",
  new: "Unheard of",
}

function tiles(view: ReportView) {
  const { apps, com, free } = view

  return [
    {
      tab: "domains" as const,
      label: "Web address",
      value:
        com?.status === "available"
          ? ".com free"
          : com?.status === "taken"
            ? ".com taken"
            : ".com unsure",
      caption: `${free.length} of ${view.domains.length} free`,
      tone: view.tones.domains,
    },
    {
      tab: "handles" as const,
      label: "Usernames",
      value: view.openHandles ? `${view.openHandles} free` : "None free",
      caption: `${view.takenHandles} of ${view.countedHandles} taken`,
      tone: view.tones.handles,
    },
    {
      tab: "apps" as const,
      label: "App stores",
      value: !apps
        ? "Unsure"
        : view.rivals
          ? "In use"
          : apps.length
            ? "Lookalike"
            : "Free",
      caption: !apps
        ? "not checked"
        : view.rivals
          ? `${view.rivals} with a similar job`
          : apps.length
            ? `${apps.length} close, other job`
            : "no app with this name",
      tone: view.tones.apps,
    },
    {
      tab: "chatbots" as const,
      label: "Chatbots",
      value: CHAT_WORD[view.chat],
      caption:
        view.chat === "locked"
          ? "sign up to see"
          : view.chat === "skipped"
            ? "check again to ask"
            : view.answered
              ? `${view.knowing} of ${view.answered} know it`
              : "none answered",
      tone: view.tones.ai,
    },
  ]
}

/** The check the page should open on: the worst news first. */
export function firstTab(view: ReportView): ReportTab {
  const list = tiles(view)
  return (
    list.find((tile) => tile.tone === "bad") ??
    list.find((tile) => tile.tone === "warn") ??
    list[0]
  ).tab
}

/** The four answers at a glance; choosing one shows its detail below. */
export default function ReportSummary({ view }: { view: ReportView }) {
  return (
    <TabsList
      aria-label="Check results"
      className="grid w-full grid-cols-2 gap-px border bg-border p-0 group-data-horizontal/tabs:h-auto md:grid-cols-4"
    >
      {tiles(view).map((tile) => (
        <TabsTrigger
          key={tile.tab}
          value={tile.tab}
          className="h-full min-w-0 flex-col items-start justify-start gap-0 border-0 bg-card p-2.5 text-left tracking-normal whitespace-normal normal-case hover:bg-muted sm:p-4 data-active:bg-[color-mix(in_oklch,var(--primary)_10%,var(--card))] dark:data-active:bg-[color-mix(in_oklch,var(--primary)_10%,var(--card))]"
        >
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {tile.label}
          </span>
          <span
            className={cn(
              "mt-1 font-heading text-2xl leading-none font-semibold sm:mt-2 sm:text-4xl",
              WORD[tile.tone]
            )}
          >
            {tile.value}
          </span>
          <span className="mt-1 text-xs font-normal text-muted-foreground">
            {tile.caption}
          </span>
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
