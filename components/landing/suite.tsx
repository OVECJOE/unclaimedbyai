import Image from "next/image"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

function TextLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      {...(href.startsWith("http")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
    >
      {children}
      <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
    </Link>
  )
}

const MORE = [
  {
    id: undefined,
    title: "Names from your idea",
    body: "Describe what you're building in a sentence. We only list the names whose .com we confirmed unregistered, and the first check on each is free.",
    href: "/auth",
    cta: "Get name ideas",
  },
  {
    id: undefined,
    title: "A watch on your shortlist",
    body: "Save the names you like. With Pro we check them again every few hours, and email you and flag the extension the moment a website address or username gets taken.",
    href: "/pricing",
    cta: "See Pro",
  },
  {
    id: "telegram",
    title: "Telegram, on the go",
    body: "Send our bot your idea and get names back in the chat, or send a name to see what is still free. No account needed to start; sign in and it spends your own allowance.",
    href: TELEGRAM_BOT_URL,
    cta: "Open in Telegram",
  },
]

/**
 * What else the product does once the first check is done. The browser
 * extension leads, shown with its real side panel; the rest are short
 * and plain.
 */
export default function Suite() {
  return (
    <section id="suite" className="scroll-mt-20 border-b px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeader
          align="start"
          eyebrow="More than a check"
          title="No name yet? Start from your idea."
          lede="Checking a name is free. The same account finds you a name, keeps an eye on the ones you like, and tests the idea behind them."
        />

        <GsapReveal>
          <div
            id="extension"
            data-reveal
            className="grid scroll-mt-24 items-center gap-10 border bg-card p-6 sm:p-10 md:grid-cols-[1fr_1.1fr] md:gap-16"
          >
            <div className="space-y-4">
              <h3 className="font-heading text-4xl leading-tight sm:text-5xl">
                Spot a name while you browse.
              </h3>
              <p className="max-w-md text-muted-foreground">
                With the free browser extension, highlight a name on any page
                and right-click to check or save it. Right-click a page to get
                name ideas from what it is about.
              </p>
              <TextLink href={EXTENSION_URL}>Add to Chrome</TextLink>
            </div>
            <div className="flex items-start justify-center gap-4 sm:gap-6">
              <Image
                src="/landing/extension-idea.jpg"
                alt="The extension's side panel, ready to turn an idea into names"
                width={361}
                height={735}
                className="w-[44%] border shadow-xl"
              />
              <Image
                src="/landing/extension-report.jpg"
                alt="A report for a name inside the extension's side panel"
                width={405}
                height={735}
                className="mt-10 w-[50%] border shadow-xl"
              />
            </div>
          </div>
        </GsapReveal>

        <GsapReveal
          stagger={0.08}
          className="grid gap-10 border-t pt-10 md:grid-cols-3 md:gap-12"
        >
          {MORE.map((item) => (
            <div
              key={item.title}
              id={item.id}
              data-reveal
              className="scroll-mt-24 space-y-3"
            >
              <h3 className="font-heading text-3xl leading-tight">
                {item.title}
              </h3>
              <p className="text-muted-foreground">{item.body}</p>
              <TextLink href={item.href}>{item.cta}</TextLink>
            </div>
          ))}
        </GsapReveal>
      </div>
    </section>
  )
}
