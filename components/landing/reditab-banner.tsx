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

// Reditab is an editor, so the name is marked the way an editor would: with
// a highlighter, in the same yellow as the marker on our own posts.
function Marked({ children }: { children: string }) {
  return (
    <span
      className="mx-0.5 px-1.5 font-heading text-base text-[#1c0840] sm:text-lg"
      style={{
        background:
          "linear-gradient(transparent 12%, #ffe66b 12%, #ffe66b 92%, transparent 92%)",
      }}
    >
      {children}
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
      <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap sm:gap-3">
        <span className="min-w-0">
          We just launched <Marked>Reditab</Marked>.
          <span className="hidden md:inline">
            {" "}
            See your page the way AI crawlers see it.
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
      </div>
    </div>
  )
}
