import type { ChatState, ReportView } from "./report-view"

export type ReportTab = "domains" | "handles" | "apps" | "chatbots"

const CHAT_WORD: Record<ChatState, string> = {
  locked: "Locked",
  skipped: "Not asked",
  unsure: "Unsure",
  known: "Known",
  faint: "Vaguely",
  similar: "Lookalike",
  new: "Unheard of",
}

export function reportTiles(view: ReportView) {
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
  const list = reportTiles(view)
  return (
    list.find((tile) => tile.tone === "bad") ??
    list.find((tile) => tile.tone === "warn") ??
    list[0]
  ).tab
}
