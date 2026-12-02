import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { REDITAB_URL } from "@/lib/reditab"

// One tile of a string of lights: a wire that sags between three bulbs.
// Colours are fixed on purpose so the strand reads the same in both themes.
const STRAND = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="18" viewBox="0 0 156 18">
    <path d="M0 1 Q26 9 52 1 Q78 9 104 1 Q130 9 156 1" fill="none" stroke="#6b6b6b" stroke-width="1.4"/>
    <g stroke="#6b6b6b" stroke-width="1.4"><path d="M26 5v3M78 5v3M130 5v3"/></g>
    <ellipse cx="26" cy="12" rx="3.4" ry="4.6" fill="#d8352f"/>
    <ellipse cx="78" cy="12" rx="3.4" ry="4.6" fill="#2f9e60"/>
    <ellipse cx="130" cy="12" rx="3.4" ry="4.6" fill="#f0b429"/>
    <ellipse cx="25" cy="10.5" rx="1" ry="1.6" fill="#fff" opacity=".55"/>
    <ellipse cx="77" cy="10.5" rx="1" ry="1.6" fill="#fff" opacity=".55"/>
    <ellipse cx="129" cy="10.5" rx="1" ry="1.6" fill="#fff" opacity=".55"/>
  </svg>`
)

function Star({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
    >
      <path d="M12 1l2.2 7.3L22 9.2l-6 4.6 2.1 7.6L12 17l-6.1 4.4L8 13.8 2 9.2l7.8-.9z" />
    </svg>
  )
}

export default function ReditabBanner() {
  return (
    <div className="relative overflow-hidden border-b bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-xs whitespace-nowrap sm:gap-3 sm:text-sm">
        <Star className="size-3.5 shrink-0 text-[#f0b429] sm:size-4" />
        <span className="min-w-0 truncate">
          <span className="sm:hidden">We just launched Reditab.</span>
          <span className="hidden sm:inline">
            We just launched Reditab, an editor for pages AI reads.
          </span>
        </span>
        <a
          href={REDITAB_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-primary underline underline-offset-4"
        >
          Visit Reditab
          <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
        </a>
        <Star className="size-3.5 shrink-0 text-[#f0b429] sm:size-4" />
      </div>
      <div
        aria-hidden="true"
        className="h-[18px] motion-safe:animate-[twinkle_3.2s_ease-in-out_infinite]"
        style={{
          backgroundImage: `url("data:image/svg+xml,${STRAND}")`,
          backgroundRepeat: "repeat-x",
          backgroundPosition: "center top",
        }}
      />
    </div>
  )
}
