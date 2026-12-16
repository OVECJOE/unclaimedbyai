import PrompterCta from "@/components/public/prompter-cta"
import LetterField from "@/components/fields/letter-field"
import { SectionHeader } from "@/components/public/section-header"

/** The last thing on a marketing page: the box again, so nobody scrolls back up. */
export default function ClosingCta({
  title = "Check your name.",
  lede = "It takes under a minute and the first check is free.",
}: {
  title?: string
  lede?: string
}) {
  return (
    <section className="relative isolate overflow-hidden px-4 py-20 md:py-28">
      <LetterField mode="claim" quiet fade="both" />
      <div className="mx-auto max-w-7xl space-y-10">
        <SectionHeader title={title} lede={lede} />
        <div data-field-avoid>
          <PrompterCta />
        </div>
      </div>
    </section>
  )
}
