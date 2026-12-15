import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

const AREAS = [
  {
    title: "Check a name",
    body: "Domains, social handles, app stores and what AI chatbots say, scored out of 100.",
    href: "/product",
    cta: "See what you get",
  },
  {
    title: "Find a name",
    body: "Describe what you are building and get names whose .com is free.",
    href: "/auth",
    cta: "Get name ideas",
  },
  {
    title: "Watch your shortlist",
    body: "Pro rechecks your names every few hours and emails you when one is taken.",
    href: "/pricing",
    cta: "See Pro",
  },
  {
    title: "Test the idea",
    body: "Idea Court finds who already builds it, questions you, and gives a verdict. Read real cases on the docket.",
    href: "/court/docket",
    cta: "Browse the docket",
  },
  {
    title: "Ask on Telegram",
    body: "Send the bot a name or an idea and get the answer in the chat.",
    href: TELEGRAM_BOT_URL,
    cta: "Open in Telegram",
  },
  {
    title: "Check as you browse",
    body: "Highlight a name on any page and right-click to check it.",
    href: EXTENSION_URL,
    cta: "Add to Chrome",
  },
]

/** Everything the product does today, in six plain cells. */
export default function ProductMap() {
  return (
    <section className="border-b bg-sidebar px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHeader
          title="What you can do here."
          lede="Check names, find names, watch them, test your idea, and do it from Telegram or your browser."
        />
        <GsapReveal
          stagger={0.06}
          className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-3"
        >
          {AREAS.map((area) => (
            <article
              key={area.title}
              data-reveal
              className="flex flex-col gap-3 bg-background p-6 sm:p-8"
            >
              <h3 className="font-heading text-3xl leading-tight">
                {area.title}
              </h3>
              <p className="flex-1 text-muted-foreground">{area.body}</p>
              <Link
                href={area.href}
                {...(area.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
              >
                {area.cta}
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </Link>
            </article>
          ))}
        </GsapReveal>
      </div>
    </section>
  )
}
