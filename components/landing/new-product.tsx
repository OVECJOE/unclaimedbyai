import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import GsapReveal from "@/components/about/gsap-reveal"
import { Button } from "@/components/ui/button"

const REDITAB_URL = "https://reditab.unclaimedbyai.com"

/**
 * An announcement for the sister product, in the same bordered surface
 * the rest of the landing uses. One sentence and one link.
 */
export default function NewProduct() {
  return (
    <section className="border-b px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        <GsapReveal>
          <div
            data-reveal
            className="flex flex-col gap-6 border bg-card p-6 md:flex-row md:items-center md:justify-between md:gap-12 md:p-10"
          >
            <div className="space-y-3">
              <p className="flex items-center gap-3 font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
                <span className="border px-2 py-0.5">New</span>
                From the makers of Unclaimed by AI
              </p>
              <h2 className="font-heading text-3xl leading-tight md:text-4xl">
                Reditab
              </h2>
              <p className="max-w-xl text-lg text-muted-foreground">
                Reditab shows which changes to your pages earn citations from AI
                answers, and says plainly when it does not know.
              </p>
            </div>
            <Button asChild size="lg" className="h-12 shrink-0 px-8">
              <a href={REDITAB_URL}>
                Visit Reditab
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
              </a>
            </Button>
          </div>
        </GsapReveal>
      </div>
    </section>
  )
}
