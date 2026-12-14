import Image from "next/image"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import TelegramPhone from "@/components/landing/telegram-phone"
import { EXTENSION_URL, TELEGRAM_BOT_URL } from "@/lib/apps"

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
  return (
    <section className="border-b px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-2">
        <div id="extension" className={`${CARD} scroll-mt-24`}>
          <div className="space-y-3">
            <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
              Check names as you browse
            </h2>
            <p className="max-w-md text-muted-foreground">
              The free Chrome extension. Highlight a name on any page,
              right-click, and see if it is free.
            </p>
            <Cta href={EXTENSION_URL}>Add to Chrome</Cta>
          </div>
          <div className="flex flex-1 items-start justify-center gap-4 sm:gap-6">
            <Image
              src="/landing/extension-idea.jpg"
              alt="The extension's side panel, ready to turn an idea into names"
              width={361}
              height={735}
              className="w-[46%] border shadow-xl"
            />
            <Image
              src="/landing/extension-report.jpg"
              alt="A report for a name inside the extension's side panel"
              width={405}
              height={735}
              className="mt-12 w-[52%] border shadow-xl"
            />
          </div>
        </div>
        <div id="telegram" className={`${CARD} scroll-mt-24`}>
          <div className="space-y-3">
            <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
              Check names in Telegram
            </h2>
            <p className="max-w-md text-muted-foreground">
              Send our bot a name and the answers come back in the chat. No
              account needed to start.
            </p>
            <Cta href={TELEGRAM_BOT_URL}>Open the bot</Cta>
          </div>
          <TelegramPhone />
        </div>
      </div>
    </section>
  )
}
