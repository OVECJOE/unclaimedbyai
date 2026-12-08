import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

const AREAS = [
  {
    title: "Check a name",
    body: "Domains on .com, .ai, .io and .co, social handles, app stores, and what ChatGPT, Claude and Perplexity already say. Scored out of 100.",
    href: "/product",
    cta: "How checks work",
  },
  {
    title: "Find a name",
    body: "Describe what you are building and get a shortlist of names whose .com we confirmed unregistered.",
    href: "/auth",
    cta: "Get name ideas",
  },
  {
    title: "Watch your shortlist",
    body: "Pro rechecks the names you love every few hours and tells you the moment one is taken.",
    href: "/pricing",
    cta: "See Pro",
  },
  {
    title: "Test the idea",
    body: "Idea Court looks up who already builds it, cross-examines you, and gives a verdict with what to do next.",
    href: "/court/docket",
    cta: "Read dismissed cases",
  },
  {
    title: "Ask on Telegram",
    body: "Send the bot a name or an idea and get the answer in the chat. No account needed to start.",
    href: TELEGRAM_BOT_URL,
    cta: "Open in Telegram",
  },
  {
    title: "Check as you browse",
    body: "Highlight a name on any page and right-click. Get name ideas from the page you are on.",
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
          eyebrow="What we sell now"
          title="The map, in"
          accent="six places."
          lede="We started with a name checker. Naming a company turned out to be a chain of questions, so each link in it got a tool."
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
