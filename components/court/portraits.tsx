// Ink portraits for everyone in the courtroom, drawn as busts in the
// product's own palette: black line and solid shapes, violet for the one
// accent each person carries, the page's card colour for skin and paper.
// They are pictures only, so they hold no text and are hidden from
// assistive technology by the card that shows them.
import { cn } from "@/lib/utils"

export type Who =
  | "judge"
  | "prosecutor"
  | "you"
  | "clerk"
  | "bailiff"
  | "stenographer"
  | "grand jury"
  | "Tired Operator"
  | "Angel Investor"
  | "Would-Be User"
  | "Sceptical Engineer"

const INK = "stroke-foreground"
const LINE = `${INK} fill-none`
const SKIN = `${INK} fill-card`
const DARK = `${INK} fill-foreground`
const ACCENT = `${INK} fill-primary`
const PAPER = `${INK} fill-card`

/** What each person wears over the shared shoulders and head. */
function Outfit({ who }: { who: Who }) {
  switch (who) {
    case "bailiff":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={DARK}
          />
          <path d="M80 104 l10 4 v8 l-10 8 l-10 -8 v-8Z" className={ACCENT} />
        </>
      )
    case "stenographer":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={`${INK} fill-secondary`}
          />
          <rect x="38" y="112" width="44" height="18" className={DARK} />
          <path d="M45 120 H75" className={`fill-none stroke-card`} />
        </>
      )
    case "grand jury":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={`${INK} fill-foreground/60`}
          />
          <path d="M50 92 L60 112 L70 92Z" className={PAPER} />
        </>
      )
    case "judge":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={DARK}
          />
          <rect x="54" y="94" width="6" height="18" className={PAPER} />
          <rect x="60" y="94" width="6" height="18" className={PAPER} />
        </>
      )
    case "prosecutor":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={DARK}
          />
          <path d="M47 92 L60 116 L73 92Z" className={PAPER} />
          <path d="M57 98 L63 98 L65 120 L60 128 L55 120Z" className={ACCENT} />
        </>
      )
    case "you":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={ACCENT}
          />
          <path d="M44 92 C46 108 74 108 76 92" className={LINE} />
          <path d="M54 102 L53 120 M66 102 L67 120" className={LINE} />
        </>
      )
    case "clerk":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={DARK}
          />
          <path d="M48 92 L60 110 L72 92Z" className={PAPER} />
          <g transform="rotate(-8 90 116)">
            <rect x="72" y="104" width="38" height="28" className={PAPER} />
            <path d="M78 112 H104 M78 118 H98 M78 124 H102" className={LINE} />
          </g>
        </>
      )
    case "Tired Operator":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={`${INK} fill-foreground/70`}
          />
          <rect x="82" y="108" width="22" height="22" className={PAPER} />
          <path d="M104 114 C114 114 114 126 104 126" className={LINE} />
          <path d="M87 112 V118 M93 112 V118" className={LINE} />
        </>
      )
    case "Angel Investor":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={DARK}
          />
          <path d="M46 92 L60 128 L74 92Z" className={PAPER} />
          <path d="M46 92 L60 106 L74 92" className={ACCENT} />
          <circle cx="60" cy="116" r="2" className={DARK} />
        </>
      )
    case "Would-Be User":
      return (
        <path
          d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
          className={`${INK} fill-secondary`}
        />
      )
    case "Sceptical Engineer":
      return (
        <>
          <path
            d="M6 130 C8 98 32 90 60 90 C88 90 112 98 114 130Z"
            className={`${INK} fill-foreground/80`}
          />
          <path d="M50 92 L56 130 M70 92 L64 130" className={LINE} />
          <rect x="53" y="112" width="14" height="14" className={ACCENT} />
        </>
      )
  }
}

/** Hair, hats and glasses, drawn over the head. */
function Head({ who }: { who: Who }) {
  switch (who) {
    case "bailiff":
      return (
        <>
          <path d="M33 38 C34 14 86 14 87 38Z" className={DARK} />
          <path d="M28 38 H92" className={LINE} strokeWidth="5" />
          <circle cx="60" cy="27" r="4" className={ACCENT} />
        </>
      )
    case "stenographer":
      return (
        <>
          <circle cx="60" cy="18" r="11" className={DARK} />
          <path
            d="M33 52 C28 18 92 18 87 52 C78 34 42 34 33 52Z"
            className={DARK}
          />
        </>
      )
    case "grand jury":
      return (
        <path
          d="M34 46 C38 20 82 20 86 46 C70 40 58 30 34 46Z"
          className={DARK}
        />
      )
    case "judge":
      return (
        <path
          d="M33 52 C28 16 92 16 87 52 C82 36 70 30 60 30 C50 30 38 36 33 52Z"
          className={DARK}
        />
      )
    case "prosecutor":
      return (
        <path
          d="M33 50 C30 18 92 14 87 50 C86 38 72 28 56 30 C44 32 36 40 33 50Z"
          className={DARK}
        />
      )
    case "you":
      return (
        <path
          d="M33 50 L35 30 L44 37 L50 21 L58 33 L68 21 L73 35 L83 27 L87 50 C80 40 40 40 33 50Z"
          className={DARK}
        />
      )
    case "clerk":
      return (
        <>
          <path
            d="M28 76 C20 18 100 18 92 76 L82 76 C86 40 34 40 38 76Z"
            className={DARK}
          />
          <circle cx="50" cy="52" r="9" className={LINE} strokeWidth="2.5" />
          <circle cx="70" cy="52" r="9" className={LINE} strokeWidth="2.5" />
          <path d="M59 52 H61" className={LINE} strokeWidth="2.5" />
        </>
      )
    case "Tired Operator":
      return (
        <>
          <path
            d="M34 46 C36 24 84 24 86 46 C78 36 42 36 34 46Z"
            className={DARK}
          />
          <path d="M43 60 Q50 64 57 60 M63 60 Q70 64 77 60" className={LINE} />
        </>
      )
    case "Angel Investor":
      return (
        <path
          d="M34 48 C32 20 88 18 86 48 C84 36 72 28 60 32 C48 28 36 38 34 48Z"
          className={DARK}
        />
      )
    case "Would-Be User":
      return (
        <>
          <path d="M32 46 C30 8 90 8 88 46Z" className={ACCENT} />
          <rect x="30" y="42" width="60" height="8" className={ACCENT} />
          <path
            d="M31 56 C26 12 94 12 89 56"
            className={LINE}
            strokeWidth="3"
          />
          <rect x="24" y="52" width="9" height="16" className={DARK} />
          <rect x="87" y="52" width="9" height="16" className={DARK} />
        </>
      )
    case "Sceptical Engineer":
      return (
        <>
          <path
            d="M34 48 C34 22 86 22 86 48 C80 38 70 34 60 36 C48 34 40 38 34 48Z"
            className={DARK}
          />
          <rect
            x="40"
            y="45"
            width="16"
            height="12"
            className={LINE}
            strokeWidth="2.5"
          />
          <rect
            x="64"
            y="45"
            width="16"
            height="12"
            className={LINE}
            strokeWidth="2.5"
          />
          <path d="M56 50 H64" className={LINE} strokeWidth="2.5" />
        </>
      )
  }
}

/** Brows set the mood: stern for the bench and the lectern, a raised one for
 *  the engineer, level for everyone else. */
function Brows({ who }: { who: Who }) {
  if (who === "judge" || who === "prosecutor")
    return (
      <path
        d="M41 44 L55 48 M79 44 L65 48"
        className={LINE}
        strokeWidth="3"
        strokeLinecap="round"
      />
    )
  if (who === "Sceptical Engineer")
    return (
      <path
        d="M41 40 L55 41 M65 44 Q72 36 80 40"
        className={LINE}
        strokeWidth="3"
        strokeLinecap="round"
      />
    )
  return (
    <path
      d="M42 44 L55 44 M65 44 L78 44"
      className={LINE}
      strokeWidth="3"
      strokeLinecap="round"
    />
  )
}

const ROLE_FACE: Record<string, Who> = {
  judge: "judge",
  prosecutor: "prosecutor",
  defendant: "you",
  bailiff: "bailiff",
  stenographer: "stenographer",
  grand_jury: "grand jury",
}

const JURY: Who[] = [
  "Tired Operator",
  "Angel Investor",
  "Would-Be User",
  "Sceptical Engineer",
]

/** The face that goes beside a line of the record. A juror who is not one of
 *  the court's own is someone from the gallery: you. */
export function faceOf(role: string, text: string): Who {
  if (role !== "jury") return ROLE_FACE[role] ?? "clerk"
  return JURY.find((name) => text.startsWith(`The ${name}:`)) ?? "you"
}

export default function Portrait({
  who,
  speaking,
  className,
}: {
  who: Who
  speaking: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 120 130"
      className={cn("block", className)}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Outfit who={who} />
      <rect x="52" y="74" width="16" height="22" className={SKIN} />
      <circle cx="33" cy="54" r="5" className={SKIN} />
      <circle cx="87" cy="54" r="5" className={SKIN} />
      <ellipse cx="60" cy="52" rx="27" ry="30" className={SKIN} />
      <Head who={who} />
      <Brows who={who} />
      <circle
        cx="50"
        cy="53"
        r="2.6"
        className="fill-foreground"
        stroke="none"
      />
      <circle
        cx="70"
        cy="53"
        r="2.6"
        className="fill-foreground"
        stroke="none"
      />
      <path d="M60 56 L57 64 L62 64" className={LINE} strokeWidth="2" />
      {speaking ? (
        <ellipse
          cx="60"
          cy="73"
          rx="6"
          ry="4.5"
          className="court-mouth fill-foreground"
          stroke="none"
        />
      ) : (
        <path d="M53 73 Q60 76 67 73" className={LINE} strokeWidth="2.5" />
      )}
    </svg>
  )
}
