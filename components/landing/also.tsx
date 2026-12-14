import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

const ITEMS = [
  {
    id: "extension",
    title: "In your browser",
    cta: "Add to Chrome",
    href: EXTENSION_URL,
  },
  {
    id: "telegram",
    title: "On Telegram",
    cta: "Open the bot",
    href: TELEGRAM_BOT_URL,
  },
]

/** The other two places to use it: two equal tiles, one line each. */
export default function Also() {
  return (
    <section className="border-b px-4 py-10 md:py-12">
      <ul className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <li key={item.id} id={item.id} className="scroll-mt-24">
            <Link
              href={item.href}
              className="flex items-center justify-between gap-4 border bg-card p-6 transition-colors hover:border-primary sm:p-8"
              {...(item.href.startsWith("http")
                ? { target: "_blank", rel: "noopener" }
                : {})}
            >
              <span className="font-heading text-3xl leading-none sm:text-4xl">
                {item.title}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary">
                {item.cta}
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
