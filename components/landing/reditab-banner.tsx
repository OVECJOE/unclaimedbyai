import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { REDITAB_LINE, REDITAB_URL } from "@/lib/reditab"

export default function ReditabBanner() {
  return (
    <a
      href={REDITAB_URL}
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b bg-card px-4 py-3 text-center text-sm hover:bg-muted"
    >
      <span className="border px-2 py-0.5 font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
        New
      </span>
      <span>{REDITAB_LINE}</span>
      <span className="inline-flex items-center gap-1 font-medium underline underline-offset-4">
        Visit Reditab
        <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
      </span>
    </a>
  )
}
