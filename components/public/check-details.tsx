import Link from "next/link"
import { Button } from "@/components/ui/button"
import FreeDomainChips from "@/components/public/free-domain-chips"
import type { NameStoryData, StoryTile } from "@/lib/name-facts"
import { cn } from "@/lib/utils"

const TILE: Record<StoryTile["state"], string> = {
  free: "border-green-600/50 bg-green-600/10 text-green-800 dark:border-green-400/50 dark:bg-green-400/10 dark:text-green-400",
  taken: "border-border text-muted-foreground",
  unknown: "border-dashed text-muted-foreground",
}

const WORD = { free: "Free", taken: "Taken", unknown: "Unknown" } as const

function Tiles({ tiles, cols }: { tiles: StoryTile[]; cols: string }) {
  return (
    <ul className={cn("grid gap-2", cols)}>
      {tiles.map((tile) => (
        <li
          key={tile.key}
          className={cn(
            "flex flex-col justify-between gap-3 border p-3",
            TILE[tile.state]
          )}
        >
          <span className="text-xs font-semibold tracking-wider uppercase">
            {WORD[tile.state]}
          </span>
          <span
            className={cn(
              "font-heading text-2xl leading-none break-words",
              tile.state === "taken" && "line-through decoration-1"
            )}
          >
            {tile.label}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Block({
  id,
  title,
  headline,
  note,
  children,
}: {
  id: string
  title: string
  headline: string
  note: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid gap-5 py-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12"
    >
      <div className="space-y-2">
        <h2
          id={`${id}-title`}
          className="text-xs font-semibold tracking-widest text-primary uppercase"
        >
          {title}
        </h2>
        <p className="font-heading text-3xl leading-tight text-balance md:text-4xl">
          {headline}
        </p>
        <p className="text-muted-foreground">{note}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

/** The three answers in full, one under another: web addresses, usernames,
 *  what chatbots say. Plain server-rendered text and tiles, no motion. */
export default function CheckDetails({
  story,
  free,
}: {
  story: NameStoryData
  free: { domain: string; tld: string }[]
}) {
  const { domains, handles, chatbots } = story
  return (
    <div className="divide-y">
      <Block
        id="web-addresses"
        title="Web addresses"
        headline={domains.headline}
        note={domains.sub}
      >
        <Tiles tiles={domains.tiles} cols="grid-cols-3 sm:grid-cols-4" />
        {free.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Free to register right now</p>
            <FreeDomainChips domains={free} />
          </div>
        ) : null}
      </Block>

      <Block
        id="usernames"
        title="Social usernames"
        headline={handles.headline}
        note={handles.sub}
      >
        <Tiles tiles={handles.tiles} cols="grid-cols-2 sm:grid-cols-3" />
      </Block>

      <Block
        id="chatbots"
        title="What chatbots say"
        headline={chatbots.headline}
        note={chatbots.sub}
      >
        {chatbots.locked ? (
          <Button size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/auth">Sign up free to see</Link>
          </Button>
        ) : null}
        {chatbots.quote ? (
          <figure className="space-y-2 bg-primary/5 p-5">
            <blockquote className="font-heading text-2xl leading-snug text-balance">
              {chatbots.quote.text}
            </blockquote>
            {chatbots.quote.model ? (
              <figcaption className="text-sm text-muted-foreground">
                {chatbots.quote.model}, when asked about {story.name}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
        {chatbots.models.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Asked: {chatbots.models.join(", ")}
          </p>
        ) : null}
      </Block>
    </div>
  )
}
