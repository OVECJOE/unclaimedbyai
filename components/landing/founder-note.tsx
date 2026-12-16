import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SectionHeader } from "@/components/public/section-header"
import { FOUNDER, QUOTES } from "@/lib/quotes"
import { cn } from "@/lib/utils"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

/** Who is behind it and why, signed; then what people said, once anyone has
 *  said something we may show. */
export default function FounderNote() {
  return (
    <section className="border-b px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <SectionHeader align="start" title="Why it exists." />
          <div className="space-y-8">
            <div className="space-y-5 text-lg leading-8 sm:text-xl sm:leading-9">
              <p>
                We picked a name for our own project the hard way: a domain
                site, a handle checker and a chatbot, one tab at a time.
              </p>
              <p className="text-muted-foreground">
                No tool said whether a chatbot already tied the name to another
                company. So we built one place that runs every check live, and
                made the first check on every name free.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t pt-6">
              <Avatar className="size-14">
                {FOUNDER.photo ? (
                  <AvatarImage src={FOUNDER.photo} alt={FOUNDER.photoAlt} />
                ) : null}
                <AvatarFallback className="bg-primary font-heading text-lg text-primary-foreground">
                  {initials(FOUNDER.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-heading text-xl leading-tight">
                  {FOUNDER.name}
                </p>
                <p className="text-sm text-muted-foreground">{FOUNDER.role}</p>
              </div>
              <div className="flex gap-4 text-sm">
                {FOUNDER.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener"
                    className="text-primary underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {QUOTES.length > 0 ? (
          <ul
            className={cn(
              "grid gap-px border bg-border",
              // As many columns as quotes, up to three, so no cell is empty
              // on a full row.
              QUOTES.length === 2 && "md:grid-cols-2",
              QUOTES.length >= 3 && "md:grid-cols-2 lg:grid-cols-3",
              QUOTES.length === 4 && "lg:grid-cols-2"
            )}
          >
            {QUOTES.map((quote) => (
              <li
                key={quote.text}
                className="flex flex-col justify-between gap-6 bg-background p-6 sm:p-8"
              >
                <blockquote className="font-heading text-2xl leading-snug">
                  {"“"}
                  {quote.text}
                  {"”"}
                </blockquote>
                <p className="text-sm">
                  {quote.name}
                  {quote.role ? (
                    <span className="block text-muted-foreground">
                      {quote.role}
                    </span>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
