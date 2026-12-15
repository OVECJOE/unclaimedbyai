import Image from "next/image"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { SectionHeader } from "@/components/public/section-header"
import { Status } from "@/components/product/visuals"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

const ROW =
  "flex items-center justify-between gap-3 border bg-background px-3 py-2 text-sm"

function Names() {
  return (
    <div className="space-y-2">
      <div className={ROW}>
        <span>vantis.com</span>
        <Status free={false} />
      </div>
      <div className={ROW}>
        <span>vantis.ai</span>
        <Status free />
      </div>
    </div>
  )
}

function Ideas() {
  return (
    <div className="space-y-2">
      <div className="border bg-background px-3 py-2 text-sm text-muted-foreground">
        A booking page for music teachers
      </div>
      <div className={ROW}>
        <span className="font-heading text-xl leading-none">Chordly</span>
        <Status free label=".com free" />
      </div>
    </div>
  )
}

function Alert() {
  return (
    <div className="border bg-background p-3">
      <p className="text-xs text-muted-foreground">Email, just now</p>
      <p className="font-heading text-xl leading-tight">
        vantis.io was just registered
      </p>
      <p className="text-sm text-muted-foreground">
        Your other options are still free.
      </p>
    </div>
  )
}

function Verdict() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
        Case dismissed
      </div>
      {["Already built", "No proven demand", "No money on the table"].map(
        (charge) => (
          <div key={charge} className={ROW}>
            <span>{charge}</span>
            <span className="text-xs font-semibold text-primary">
              Does not hold
            </span>
          </div>
        )
      )}
    </div>
  )
}

function Shot({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={735}
      className="mx-auto h-auto w-auto max-w-[70%] border shadow-lg shadow-primary/15"
    />
  )
}

const AREAS = [
  {
    title: "Know it's free before you fall for it.",
    body: "Websites, usernames, apps and what AI chatbots say, with one score out of 100.",
    href: "/product",
    cta: "See what you get",
    picture: <Names />,
  },
  {
    title: "Get names that are ready to use.",
    body: "Describe what you are building and get names whose .com is free.",
    href: "/auth",
    cta: "Get name ideas",
    picture: <Ideas />,
  },
  {
    title: "Hear the moment a name is taken.",
    body: "Put your favourites on a watchlist and we email you the day one goes.",
    href: "/pricing",
    cta: "Start with Pro",
    picture: <Alert />,
  },
  {
    title: "Find out if your idea is worth building.",
    body: "A court of experts looks for who already sells it, then rules. Read real cases on the docket.",
    href: "/court/docket",
    cta: "Browse the docket",
    picture: <Verdict />,
  },
  {
    title: "Check a name without leaving the chat.",
    body: "Send our Telegram bot a name or an idea and the answer comes back in the chat.",
    href: TELEGRAM_BOT_URL,
    cta: "Open in Telegram",
    shot: true,
    picture: (
      <Shot
        src="/landing/telegram-report.png"
        alt="The Telegram bot answering with a report card"
      />
    ),
  },
  {
    title: "Check any name you spot while browsing.",
    body: "Highlight a name on any page, right-click, and see if it is free.",
    href: EXTENSION_URL,
    cta: "Add to Chrome",
    shot: true,
    picture: (
      <Shot
        src="/landing/extension-report.jpg"
        alt="A name's report inside the Chrome extension"
      />
    ),
  },
]

/** Everything the product does for you, each with a picture of it. */
export default function ProductMap() {
  return (
    <section className="border-b bg-sidebar px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHeader
          title="What you can do here."
          lede="Check names, find names, keep watch, test your idea, and do it from Telegram or your browser."
        />
        <GsapReveal
          stagger={0.06}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {AREAS.map((area) => (
            <article
              key={area.title}
              data-reveal
              className="flex flex-col border bg-background"
            >
              <div
                className={cn(
                  "flex h-56 justify-center overflow-hidden border-b bg-sidebar px-5",
                  area.shot ? "items-start pt-5" : "items-center py-5"
                )}
              >
                <div className="w-full">{area.picture}</div>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <h3 className="font-heading text-3xl leading-tight">
                  {area.title}
                </h3>
                <p className="flex-1 text-muted-foreground">{area.body}</p>
                <Button variant="outline" className="w-full" asChild>
                  <Link
                    href={area.href}
                    {...(area.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {area.cta}
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </GsapReveal>
      </div>
    </section>
  )
}
