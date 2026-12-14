import Image from "next/image"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import TelegramPhone from "@/components/landing/telegram-phone"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"
import { SAMPLE_SHEETS } from "@/lib/landing-sheets"

const CARD = "flex flex-col gap-8 border bg-card p-6 sm:p-10"

function Cta({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
    >
      {children}
      <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
    </Link>
  )
}

/** The other two places to use it, each shown as it looks: the extension's
 *  side panel, and the bot's chat in a phone. */
export default function Also() {
  const sheet = SAMPLE_SHEETS.find((one) => one.name === "Roastrail")
  const free = (tld: string) =>
    sheet?.domains.find((d) => d.tld === tld)?.free ? "free" : "taken"
  return (
    <section className="border-b px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-2">
        <div id="extension" className={`${CARD} scroll-mt-24`}>
          <div className="space-y-3">
            <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
              In your browser
            </h2>
            <Cta href={EXTENSION_URL}>Add to Chrome</Cta>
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
        <div id="telegram" className={`${CARD} scroll-mt-24`}>
          <div className="space-y-3">
            <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
              On Telegram
            </h2>
            <Cta href={TELEGRAM_BOT_URL}>Open the bot</Cta>
          </div>
          {sheet?.handles ? (
            <TelegramPhone
              name="Roastrail"
              lines={[
                {
                  from: "bot",
                  text: "Send me a name, or describe your idea.",
                },
                { from: "me", text: "Roastrail" },
                {
                  from: "bot",
                  text: `roastrail.com is ${free("com")}`,
                  good: free("com") === "free",
                },
                {
                  from: "bot",
                  text: `roastrail.ai is ${free("ai")}`,
                  good: free("ai") === "free",
                },
                {
                  from: "bot",
                  text: `${sheet.handles.free} of ${sheet.handles.of} usernames free. Taken: Medium.`,
                },
              ]}
            />
          ) : null}
        </div>
      </div>
    </section>
  )
}
