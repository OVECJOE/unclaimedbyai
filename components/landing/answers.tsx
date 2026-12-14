import { SectionHeader } from "@/components/public/section-header"
import { cn } from "@/lib/utils"

/** What a result looks like, as four tiles, each answering one question. The
 *  figures are an example, labelled as one. */
const TILES = [
  {
    ask: "Is the .com free?",
    title: "Web address",
    value: ".com free",
    good: true,
  },
  {
    ask: "Are the usernames free?",
    title: "Usernames",
    value: "5 of 6 free",
    good: true,
  },
  {
    ask: "Is there an app with this name?",
    title: "App stores",
    value: "Free",
    good: true,
  },
  {
    ask: "What do chatbots say it is?",
    title: "Chatbots",
    value: "Unheard of",
    good: true,
  },
]

export default function Answers() {
  return (
    <section className="border-b px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl space-y-8">
        <SectionHeader eyebrow="Every name" title="Is the name really yours?" />
        <ul className="grid grid-cols-2 gap-px border bg-border lg:grid-cols-4">
          {TILES.map((tile) => (
            <li key={tile.title} className="space-y-3 bg-card p-5 sm:p-7">
              <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {tile.title}
              </p>
              <p
                className={cn(
                  "font-heading text-4xl leading-none sm:text-5xl",
                  tile.good && "text-green-700 dark:text-green-400"
                )}
              >
                {tile.value}
              </p>
              <p className="text-sm text-muted-foreground">{tile.ask}</p>
            </li>
          ))}
        </ul>
        <p className="text-center text-xs text-muted-foreground">
          An example result.
        </p>
      </div>
    </section>
  )
}
