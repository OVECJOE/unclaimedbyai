import type { IdeaOutcome, TraceIdea } from "@/lib/api"

export const STUDIOS: Record<
  TraceIdea["studio"],
  { name: string; how: string }
> = {
  coined: {
    name: "Invented words",
    how: "Short new words that read the way they sound.",
  },
  blends: {
    name: "Blended words",
    how: "Two familiar pieces from your world joined into one.",
  },
  borrowed: {
    name: "Borrowed words",
    how: "A short word with an ending, or a word from another language.",
  },
  stretch: {
    name: "Further afield",
    how: "Asked when the obvious words were all registered.",
  },
}

export const FIRST_STUDIOS = ["coined", "blends", "borrowed"] as const

export const DROPPED: Record<
  Exclude<IdeaOutcome, "listed" | "spare" | "alt_tld">,
  { label: string; short: string }
> = {
  com_taken: { label: ".com taken", short: ".com taken" },
  handles_taken: { label: "Handles taken", short: "handles taken" },
  hard: { label: "Not plain letters", short: "not plain letters" },
  length: { label: "Wrong length", short: "too short or too long" },
  close: { label: "Too close", short: "too close to another product" },
  no_answer: { label: "Not confirmed", short: "registry did not answer" },
}

export const CHECKS = [
  {
    key: "domains",
    label: "Domains",
    what: "Asks the registry whether anyone has registered the address.",
  },
  {
    key: "social",
    label: "Social handles",
    what: "Looks for the handle on social sites. Instagram and TikTok are checked when you open a name.",
  },
  {
    key: "ai",
    label: "What AI thinks",
    what: "Asks chatbots what the name means to them, to catch an existing brand or a bad meaning.",
  },
  {
    key: "apps",
    label: "App Store",
    what: "Searches the US App Store for the same or a look-alike name.",
  },
  {
    key: "score",
    label: "Overall score",
    what: "Combines the checks above. A taken or confused name scores low.",
  },
] as const

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`
