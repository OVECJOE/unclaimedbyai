import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import Wordmark from "@/components/report/wordmark"
import { comOf } from "@/lib/com-status"
import { TRADES, tradeTitle, type Trade } from "@/lib/trade-names"
import { cn, formatDay, nameToSlug } from "@/lib/utils"

/** Names for one kind of business, each with a .com nobody had registered
 *  on the day shown. */
export default function TradeNames({
  trade,
  askedOn,
}: {
  trade: Trade
  askedOn: Date
}) {
  return (
    <>
      <section className="px-4 pt-10 pb-12 md:pt-16 md:pb-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <div className="space-y-5">
            <h1 className="font-heading text-6xl leading-[0.95] tracking-tight text-balance sm:text-7xl lg:text-8xl">
              {tradeTitle(trade)}
            </h1>
            <p className="max-w-2xl text-xl text-pretty text-muted-foreground">
              Nobody had registered these {trade.names.length} as a .com when we
              asked the registry on {formatDay(askedOn)}. Open one to check its
              usernames too.
            </p>
          </div>
          <FocusPrompterButton mode="idea" className="max-sm:w-full">
            Get names for my {trade.business}
            <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
          </FocusPrompterButton>
        </div>
      </section>

      <section className="px-4 pb-16 md:pb-24">
        <ul className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trade.names.map(({ name, why, design }) => (
            <li key={name} className="flex">
              {/* A name nobody has checked has no page to index yet. */}
              <Link
                href={`/check/${nameToSlug(name)}`}
                rel="nofollow"
                prefetch={false}
                className="group flex w-full flex-col border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/15 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
              >
                {design ? (
                  <div className="border-b">
                    <Wordmark name={name} design={design} aspect={1.6} fixed />
                  </div>
                ) : null}
                <div className="flex flex-1 items-start justify-between gap-3 p-5">
                  <div className="space-y-1">
                    <h2
                      className={
                        design
                          ? "sr-only"
                          : "pb-3 font-heading text-4xl leading-tight text-balance lg:text-5xl"
                      }
                    >
                      {name}
                    </h2>
                    <p className="text-lg font-semibold">
                      {comOf(name)} is free
                    </p>
                    <p className="text-sm text-pretty text-muted-foreground">
                      {why}
                    </p>
                  </div>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t px-4 py-16 md:py-24">
        <div className="mx-auto max-w-7xl space-y-8">
          <h2 className="font-heading text-4xl tracking-tight sm:text-5xl">
            Naming something else?
          </h2>
          <TradeLinks except={trade.slug} />
        </div>
      </section>
    </>
  )
}

/** Every kind of business that has a page, as a ruled list. */
export function TradeLinks({ except }: { except?: string }) {
  return (
    <ul
      className={cn(
        "grid border-t sm:grid-cols-2 sm:gap-x-12",
        // Nine links fill three columns; all ten fill two.
        except && "lg:grid-cols-3"
      )}
    >
      {TRADES.filter((one) => one.slug !== except).map((one) => (
        <li key={one.slug} className="border-b">
          <Link
            href={`/names/${one.slug}`}
            className="group flex min-h-14 items-center justify-between gap-3 py-3 text-lg font-medium transition-colors hover:text-primary"
          >
            <span className="first-letter:uppercase">{one.business}</span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}
