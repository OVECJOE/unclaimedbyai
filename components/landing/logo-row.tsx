import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import Wordmark from "@/components/report/wordmark"
import { SAMPLE_LOGOS, type FeaturedSheet } from "@/lib/landing-sheets"
import type { Design } from "@/lib/wordmark"

type Item = {
  key: string
  name: string
  design: Design | null
  variant: number
  href?: string
  comFree: boolean
}

function itemsFrom(featured: FeaturedSheet[]): Item[] {
  if (featured.length >= 3) {
    return featured.map((one) => ({
      key: one.slug,
      name: one.name,
      design: one.mark,
      variant: one.variant,
      href: `/brand/${one.slug}`,
      comFree: one.domains.find((d) => d.tld === "com")?.free === true,
    }))
  }
  return SAMPLE_LOGOS.map((one) => ({
    key: one.name,
    name: one.name,
    design: one.design,
    variant: 0,
    comFree: false,
  }))
}

function Tile({ item }: { item: Item }) {
  const body = (
    <>
      <Wordmark
        name={item.name}
        variant={item.variant}
        design={item.design}
        aspect={5 / 3}
        className="rounded-lg"
      />
      <span className="mt-2 flex items-center justify-between gap-2 px-0.5">
        <span className="truncate font-heading text-lg leading-none">
          {item.name}
        </span>
        {item.comFree ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
            .com free
          </span>
        ) : null}
      </span>
    </>
  )
  const box = "block w-48 shrink-0 border bg-card p-2 sm:w-56"
  return item.href ? (
    <Link
      href={item.href}
      className={`${box} transition-colors hover:border-primary`}
    >
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  )
}

/** A row of logos sliding past, so the first screen already shows the result.
 *  The list is doubled so the slide can loop; the copy is hidden from
 *  assistive tech. Still on a phone that prefers less motion. */
export default function LogoRow({ featured }: { featured: FeaturedSheet[] }) {
  const items = itemsFrom(featured)
  return (
    <div
      className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
      aria-label="Logos made here"
    >
      <ul className="flex w-max gap-3 motion-safe:animate-[logorow_50s_linear_infinite] motion-safe:hover:[animation-play-state:paused]">
        {[...items, ...items].map((item, index) => (
          <li
            key={`${item.key}-${index}`}
            aria-hidden={index >= items.length ? true : undefined}
          >
            <Tile item={item} />
          </li>
        ))}
      </ul>
    </div>
  )
}
