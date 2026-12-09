// The courtroom from above, as a drawn plan: the bench with the clerk's desk
// before it, the witness stand and jury box to either side, the lectern, two
// counsel tables and the public gallery behind the bar. The judge stays on
// the bench. Counsel rise and walk to the lectern to speak, you cross to the
// witness stand to answer, and the juror who speaks steps into the aisle.
// Pictures only: no text a screen reader would need, no controls.
import { cn } from "@/lib/utils"
import type { Who } from "./portraits"

type Seat = "judge" | "prosecutor" | "you" | "clerk" | "jury"

const JURORS: Who[] = [
  "Tired Operator",
  "Angel Investor",
  "Would-Be User",
  "Sceptical Engineer",
]

type Spot = { x: number; y: number }

const SEATS = {
  judge: { x: 160, y: 22 },
  clerk: { x: 160, y: 70 },
  prosecutor: { x: 80, y: 158 },
  you: { x: 240, y: 158 },
} satisfies Record<string, Spot>

const JUROR_SEATS: Spot[] = JURORS.map((_, index) => ({
  x: 24,
  y: 72 + index * 24,
}))

/** Where a person stands to speak, as a move from their seat. */
const LECTERN: Spot = { x: 160, y: 118 }
const WITNESS: Spot = { x: 292, y: 58 }

function Person({
  at,
  to,
  lit,
  rises = false,
}: {
  at: Spot
  to?: Spot
  lit: boolean
  rises?: boolean
}) {
  const here = to ?? at
  return (
    <g
      style={{ transform: `translate(${here.x}px, ${here.y}px)` }}
      className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out"
    >
      <g
        style={{ transform: `scale(${rises ? 1.35 : 1})` }}
        className="motion-safe:transition-transform motion-safe:duration-300"
      >
        {lit ? (
          <circle
            r="13"
            className="court-ring fill-none stroke-primary"
            strokeWidth="1.5"
          />
        ) : null}
        <ellipse
          cy="3"
          rx="9"
          ry="5.5"
          className={cn(
            "transition-colors duration-300",
            lit ? "fill-primary" : "fill-foreground/55"
          )}
        />
        <circle
          cy="-1"
          r="5"
          className={cn(
            "stroke-card transition-colors duration-300",
            lit ? "fill-primary" : "fill-foreground/70"
          )}
          strokeWidth="1"
        />
      </g>
    </g>
  )
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      className="fill-muted-foreground font-mono"
      style={{ fontSize: 6.5, letterSpacing: "0.08em" }}
    >
      {children.toUpperCase()}
    </text>
  )
}

const FURNITURE = "fill-card stroke-foreground/40"

export default function CourtPlan({
  speaker,
  juror,
}: {
  /** Who has the floor, or none between speeches. */
  speaker: Seat | null
  /** Which of the four jurors, when the jury has the floor. */
  juror: Who | null
}) {
  return (
    <svg viewBox="0 0 320 232" className="block h-auto w-full" strokeWidth="1">
      {/* The bench, the clerk's desk before it, and the lectern. */}
      <rect x="104" y="8" width="112" height="28" className={FURNITURE} />
      <rect x="196" y="22" width="10" height="6" className="fill-foreground" />
      <rect x="126" y="48" width="68" height="12" className={FURNITURE} />
      <rect x="152" y="108" width="16" height="20" className={FURNITURE} />

      {/* The jury box, on the left. */}
      <rect x="8" y="58" width="32" height="104" className={FURNITURE} />
      {/* The witness stand, on the right. */}
      <rect x="272" y="40" width="40" height="36" className={FURNITURE} />

      {/* Counsel tables, then the bar and the public gallery. */}
      <rect x="44" y="132" width="72" height="14" className={FURNITURE} />
      <rect x="204" y="132" width="72" height="14" className={FURNITURE} />
      <path
        d="M8 182 H140 M180 182 H312"
        className="stroke-foreground/60"
        strokeWidth="2"
      />
      {[0, 1].map((row) => (
        <g key={row} className="fill-foreground/10">
          {Array.from({ length: 9 }, (_, column) => (
            <rect
              key={column}
              x={22 + column * 32}
              y={192 + row * 17}
              width="22"
              height="9"
            />
          ))}
        </g>
      ))}

      <Label x={160} y={46}>
        Bench
      </Label>
      <Label x={24} y={172}>
        Jury
      </Label>
      <Label x={292} y={86}>
        Witness
      </Label>
      <Label x={80} y={176}>
        Prosecution
      </Label>
      <Label x={240} y={176}>
        Defence
      </Label>
      <Label x={160} y={226}>
        Public
      </Label>

      <Person at={SEATS.judge} lit={speaker === "judge"} />
      <Person
        at={SEATS.clerk}
        lit={speaker === "clerk"}
        rises={speaker === "clerk"}
      />
      <Person
        at={SEATS.prosecutor}
        to={speaker === "prosecutor" ? LECTERN : undefined}
        lit={speaker === "prosecutor"}
        rises={speaker === "prosecutor"}
      />
      <Person
        at={SEATS.you}
        to={speaker === "you" ? WITNESS : undefined}
        lit={speaker === "you"}
        rises={speaker === "you"}
      />
      {JURORS.map((name, index) => {
        const up = speaker === "jury" && juror === name
        const seat = JUROR_SEATS[index]
        return (
          <Person
            key={name}
            at={seat}
            to={up ? { x: seat.x + 26, y: seat.y } : undefined}
            lit={up}
            rises={up}
          />
        )
      })}
    </svg>
  )
}
