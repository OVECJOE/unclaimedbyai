import type { ReportView, Tone } from "@/lib/report-view"
import { cn } from "@/lib/utils"

const BAR: Record<Tone, string> = {
  good: "bg-green-600 dark:bg-green-400",
  warn: "bg-amber-500",
  bad: "bg-destructive",
  none: "bg-border",
}

function tiles(view: ReportView) {
  const { apps } = view
  return [
    {
      href: "#domains",
      label: "Domains",
      value: `${view.free.length}/${view.domains.length}`,
      caption:
        view.com?.status === "available"
          ? "free, .com included"
          : view.com?.status === "taken"
            ? "free, .com taken"
            : "free",
      tone: view.tones.domains,
    },
    {
      href: "#handles",
      label: "Handles",
      value: `${view.openHandles}/${view.countedHandles}`,
      caption: "free",
      tone: view.tones.handles,
    },
    {
      href: "#apps",
      label: "App Store",
      value: apps ? String(apps.length) : "–",
      caption: !apps
        ? "not checked"
        : view.rivals
          ? `${view.rivals === 1 ? "one does" : `${view.rivals} do`} a similar job`
          : apps.length === 1
            ? "app with a close name"
            : "apps with a close name",
      tone: view.tones.apps,
    },
    {
      href: "#chatbots",
      label: "Chatbots",
      value: view.answered ? `${view.knowing}/${view.answered}` : "–",
      caption: view.answered ? "already know the name" : "no answer",
      tone: view.tones.ai,
    },
  ]
}

/** The four answers at a glance; each one jumps to its detail. */
export default function ReportSummary({ view }: { view: ReportView }) {
  return (
    <nav
      aria-label="Check results"
      className="grid grid-cols-2 gap-px border bg-border md:grid-cols-4"
    >
      {tiles(view).map((tile) => (
        <a
          key={tile.href}
          href={tile.href}
          className="group relative bg-card p-4 pt-5 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <span
            aria-hidden="true"
            className={cn("absolute inset-x-0 top-0 h-1", BAR[tile.tone])}
          />
          <span className="block text-xs font-semibold tracking-wider text-muted-foreground uppercase group-hover:text-primary">
            {tile.label}
          </span>
          <span className="mt-2 block font-heading text-4xl leading-none font-semibold tabular-nums">
            {tile.value}
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {tile.caption}
          </span>
        </a>
      ))}
    </nav>
  )
}
