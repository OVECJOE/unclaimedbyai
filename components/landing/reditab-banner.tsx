import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { REDITAB_URL } from "@/lib/reditab"

// It snows letters: the same kind of letters that fill the hero's name field,
// drifting down behind the line. Fixed positions so the page renders the same
// on the server and in the browser.
const FLAKES = [
  ["u", 3, 0],
  ["n", 9, 1.6],
  ["c", 15, 0.7],
  ["l", 21, 2.4],
  ["a", 27, 1.1],
  ["i", 33, 2.9],
  ["m", 39, 0.3],
  ["e", 45, 1.9],
  ["d", 51, 2.6],
  ["b", 57, 0.9],
  ["y", 63, 2.1],
  ["a", 69, 0.5],
  ["i", 75, 1.4],
  ["r", 81, 2.8],
  ["e", 87, 1.0],
  ["d", 93, 2.2],
] as const

// Reditab is an editor, so the name is marked the way an editor would: circled
// in red pen, with a little bow tied at the bottom of the loop.
function Circled({ children }: { children: string }) {
  return (
    <span className="relative mx-1.5 inline-block px-1 font-heading text-base sm:text-lg">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+1rem)] overflow-visible"
      >
        <path
          d="M16 6 C40 -1 82 0 95 14 C103 26 80 38 48 38 C16 38 -3 30 3 17 C8 7 30 2 60 3"
          fill="none"
          stroke="#c8322d"
          strokeWidth="1.8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <g
          fill="none"
          stroke="#2f9e60"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        >
          <path d="M22 35 C14 30 9 33 6 28" />
          <path d="M80 36 C88 33 93 33 97 27" />
        </g>
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 14"
        className="absolute -top-2 left-1/2 h-3 w-5 -translate-x-1/2 rotate-180 overflow-visible"
      >
        <path
          d="M12 7 C8 0 1 0 2 5 C3 10 9 8 12 7 C15 8 21 10 22 5 C23 0 16 0 12 7 Z M12 7 L8 14 M12 7 L16 14"
          fill="none"
          stroke="#c8322d"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export default function ReditabBanner() {
  return (
    <div className="relative overflow-hidden border-b bg-card">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {FLAKES.map(([letter, left, delay], i) => (
          <span
            key={i}
            className="absolute -top-3 font-mono text-[0.7rem] text-primary opacity-0 motion-safe:animate-[letterfall_4.5s_linear_infinite]"
            style={{ left: `${left}%`, animationDelay: `-${delay}s` }}
          >
            {letter}
          </span>
        ))}
      </div>
      <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-xs whitespace-nowrap sm:gap-3 sm:text-sm">
        <span className="min-w-0">
          We just launched
          <Circled>Reditab</Circled>
          <span className="hidden sm:inline">
            , an editor for pages AI reads.
          </span>
          <span className="sm:hidden">.</span>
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
      </div>
    </div>
  )
}
