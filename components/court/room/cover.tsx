"use client"

// The shut case file. It is ordinary page, not part of the 3D picture: sharp on
// any screen, shaped to it, and there at once while the court is still being
// set behind it. Opening it swings the board back on the room.
import LetterField from "@/components/fields/letter-field"
import { cn } from "@/lib/utils"
import { Block } from "./block"
import { COURT } from "./palette"

const SWING = `
@keyframes court-cover-swing {
  to { transform: rotateY(-104deg) }
}`

export default function Cover({
  title,
  idea,
  caseId,
  opening,
  waiting,
  onOpen,
  onGone,
}: {
  title: string
  idea: string
  caseId: string
  /** The board is swinging back. */
  opening: boolean
  /** Opened before the room was ready: what to say meanwhile. */
  waiting: string | null
  onOpen: () => void
  onGone: () => void
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-[5] [perspective:2200px]",
        opening && "pointer-events-none"
      )}
    >
      <style>{SWING}</style>
      <div
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) onGone()
        }}
        className={cn(
          "relative isolate size-full origin-left overflow-hidden bg-card [backface-visibility:hidden]",
          opening &&
            "animate-[court-cover-swing_1.1s_cubic-bezier(0.5,0,0.2,1)_forwards] shadow-2xl"
        )}
      >
        <LetterField fade="both" />
        <div className="absolute inset-x-3 top-14 bottom-3 border-2 border-primary p-1.5 sm:inset-x-8 sm:bottom-8">
          <div
            className="flex size-full flex-col items-center justify-center gap-6 border px-4 text-center"
            style={{ borderColor: COURT.gold }}
          >
            <div data-field-avoid className="space-y-4">
              <p className="text-xs font-semibold tracking-[0.25em] text-muted-foreground uppercase">
                Case No. {caseId}
              </p>
              <h2 className="font-heading text-5xl leading-none text-balance sm:text-7xl">
                {title}
              </h2>
              <p className="mx-auto line-clamp-6 max-w-xl font-heading text-2xl leading-snug text-balance italic sm:text-3xl">
                {idea}
              </p>
            </div>
            <div data-field-avoid className="pr-2 pb-2">
              <Block onClick={onOpen} disabled={waiting !== null}>
                {waiting ?? "Open the case"}
              </Block>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
