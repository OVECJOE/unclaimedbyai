import { SectionHeader } from "@/components/public/section-header"
import { SAMPLE_SHEETS, SAMPLE_TAKEN } from "@/lib/landing-sheets"
import { cn } from "@/lib/utils"

const NAME = "Roastrail"
const PLATFORMS: Record<string, string> = {
  medium: "Medium",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  snapchat: "Snapchat",
}

/** One real check, run on the name Roastrail: the answers the site gives for
 *  every name. The figures come from the checks run on the date shown. */
export default function Answers() {
  const sheet = SAMPLE_SHEETS.find((one) => one.name === NAME)
  if (!sheet?.checked_at || !sheet.handles) return null
  const free = (tld: string) =>
    sheet.domains.find((d) => d.tld === tld)?.free === true
  const taken = SAMPLE_TAKEN[NAME] ?? []
  const day = new Date(sheet.checked_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
  const tiles = [
    {
      title: "Web address",
      value: free("com") ? ".com free" : ".com taken",
      good: free("com"),
      note: `${NAME.toLowerCase()}.com`,
    },
    {
      title: "AI address",
      value: free("ai") ? ".ai free" : ".ai taken",
      good: free("ai"),
      note: `${NAME.toLowerCase()}.ai`,
    },
    {
      title: "Usernames",
      value: `${sheet.handles.free} of ${sheet.handles.of} free`,
      good: true,
      note: "X, Instagram, TikTok, YouTube, GitHub and more",
    },
    ...(taken.length
      ? [
          {
            title: PLATFORMS[taken[0]] ?? taken[0],
            value: "Taken",
            good: false,
            note: "The ones that are gone are shown too",
          },
        ]
      : []),
  ]
  return (
    <section className="border-b px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionHeader
          eyebrow={`${NAME}, checked ${day}`}
          title="Is the name really yours?"
        />
        <ul className="grid grid-cols-2 gap-px border bg-border lg:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.title} className="space-y-3 bg-card p-5 sm:p-7">
              <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {tile.title}
              </p>
              <p
                className={cn(
                  "font-heading text-4xl leading-none sm:text-5xl",
                  tile.good
                    ? "text-green-700 dark:text-green-400"
                    : "text-destructive"
                )}
              >
                {tile.value}
              </p>
              <p className="text-sm text-muted-foreground">{tile.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
