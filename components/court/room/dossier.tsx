"use client"

// The case file: the folder you opened at the start, brought up again inside
// the court. Index tabs along the top, a letterhead, and three pages that turn
// like paper. Charges are numbered and stamped, exhibits are tagged, and the
// transcript is set out by stage. It stays within the room, so the app's own
// bars keep working while it is open.
import { Fragment, useState } from "react"
import { Dialog, Tabs } from "radix-ui"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowUpRight01Icon,
  Cancel01Icon,
  Folder01Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import WebsiteFavicon from "@/components/blog/website-favicon"
import {
  SCALES,
  type CourtCase,
  type CourtExhibit,
  type CourtStage,
  type VerdictCount,
} from "@/lib/court"
import { cn } from "@/lib/utils"
import {
  countTitle,
  EXHIBITS,
  OVERALL_WORDS,
  splitParts,
  VERDICT_WORDS,
} from "../labels"
import Portrait, { faceOf } from "../portraits"
import { whoSpeaks } from "../record"
import { rivalsOf } from "../rivals"
import { PagesBody, StageBody } from "../stage-note"
import Spoken from "../spoken"
import { COURT } from "./palette"

const EYEBROW =
  "text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase"

// The folder is the room's violet, in card stock.
const BOARD = "color-mix(in oklab, var(--primary) 30%, var(--card))"
const BOARD_BACK = "color-mix(in oklab, var(--primary) 46%, var(--card))"

const SWING = `
@keyframes court-folder-rise {
  from { opacity: 0; transform: translateY(18%) scale(0.92) }
}
@keyframes court-folder-swing {
  0%, 15% { transform: rotateY(0) }
  99% { transform: rotateY(-104deg); visibility: visible }
  100% { transform: rotateY(-104deg); visibility: hidden }
}
/* Pages are hinged at the left. Those already read are turned over it; those to
   come lie flat underneath, hidden once the turn is done. */
.court-page {
  transform-origin: left center;
  backface-visibility: hidden;
  transition: transform 0.62s cubic-bezier(0.55, 0.05, 0.2, 1),
    filter 0.62s ease, visibility 0s linear 0.62s;
  visibility: hidden;
}
.court-page[data-at="open"] { visibility: visible; transition-delay: 0s }
.court-page[data-at="turned"] {
  transform: rotateY(-112deg);
  filter: brightness(0.86);
}
.court-page[data-at="open"] > * { animation: court-ink 0.5s 0.18s ease-out both }
.court-page[data-at="open"] > :nth-child(2) { animation-delay: 0.26s }
.court-page[data-at="open"] > :nth-child(n + 3) { animation-delay: 0.34s }
@keyframes court-ink { from { opacity: 0; translate: 0 10px } }
@media (prefers-reduced-motion: reduce) {
  .court-page, .court-page > * { transition: none; animation: none !important }
}`

const TONE: Record<string, string> = {
  guilty: "border-destructive text-destructive",
  not_proven: "border-muted-foreground text-muted-foreground",
  dismissed: "border-primary text-primary",
}
const BAR: Record<string, string> = {
  guilty: "bg-destructive",
  not_proven: "bg-muted-foreground/40",
  dismissed: "bg-primary",
}
const ROMAN = ["", "I", "II", "III"]

function Stamp({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-block -rotate-6 border-4 border-double px-2 py-0.5 text-xs font-bold tracking-[0.12em] whitespace-nowrap uppercase sm:px-3 sm:py-1 sm:text-sm sm:tracking-[0.16em]",
        className
      )}
    >
      {children}
    </span>
  )
}

/** A heading over a part of a page, ruled out to the margin. */
function Part({ children }: { children: React.ReactNode }) {
  return (
    <h3 className={cn(EYEBROW, "flex items-center gap-3 whitespace-nowrap")}>
      {children}
      <span aria-hidden className="h-px w-full bg-border" />
    </h3>
  )
}

/** The jury's five votes as five blocks, with the count in words. */
function Jury({
  courtCase,
  ruled,
}: {
  courtCase: CourtCase
  ruled: VerdictCount
}) {
  const parts = splitParts(courtCase.ruling?.verdict?.split, ruled.count)
  if (!parts) return null
  return (
    <div className="space-y-1.5">
      <div aria-hidden className="flex gap-1">
        {parts.flatMap(({ kind, votes }) =>
          Array.from({ length: votes }, (_, i) => (
            <span
              key={`${kind}-${i}`}
              className={cn("h-2 flex-1", BAR[kind])}
            />
          ))
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        The jury:{" "}
        {parts
          .map(
            ({ kind, votes }) =>
              `${votes} ${(VERDICT_WORDS[kind] ?? kind).toLowerCase()}`
          )
          .join(", ")}
      </p>
    </div>
  )
}

function Charges({
  courtCase,
  menu,
}: {
  courtCase: CourtCase
  menu: React.ReactNode
}) {
  const ruling = courtCase.ruling
  const counts = ruling?.counts ?? []
  const verdict = ruling?.verdict
  const onCount = courtCase.state === "trial" ? courtCase.count : null
  return (
    <>
      <section className="bg-primary/5 p-5">
        <div className="flex min-h-8 items-center justify-between gap-3">
          <h3 className={cn(EYEBROW, "text-primary")}>In the matter of</h3>
          {menu}
        </div>
        <p className="font-heading text-2xl leading-snug text-pretty sm:text-3xl">
          {courtCase.brief}
        </p>
      </section>

      {counts.length > 0 ? (
        <ol className="space-y-4">
          {counts.map((one) => {
            const ruled = verdict?.counts.find((v) => v.count === one.count)
            const now = onCount === one.count
            return (
              <li
                key={one.count}
                className={cn("border", now && "border-2 border-primary")}
              >
                <div className="flex items-center gap-4 border-b p-4 sm:px-5">
                  <span
                    aria-hidden
                    className="w-10 shrink-0 text-center font-heading text-4xl leading-none text-primary"
                  >
                    {ROMAN[one.count] ?? one.count}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={EYEBROW}>Count {one.count}</p>
                    <p className="font-heading text-2xl leading-tight">
                      {countTitle(one)}
                    </p>
                  </div>
                  {/* Stamped in the corner, where a clerk would put it. */}
                  <div className="shrink-0 self-start">
                    {ruled ? (
                      <Stamp className={TONE[ruled.verdict]}>
                        {VERDICT_WORDS[ruled.verdict] ?? ruled.verdict}
                      </Stamp>
                    ) : now ? (
                      <Stamp className="border-primary text-primary">
                        Being heard
                      </Stamp>
                    ) : onCount !== null && one.count < onCount ? (
                      <Stamp className="border-muted-foreground text-muted-foreground">
                        Heard
                      </Stamp>
                    ) : null}
                  </div>
                </div>
                <div className="space-y-4 p-4 sm:px-5">
                  <Spoken text={one.charge} />
                  {one.evidence.length > 0 ? (
                    <div className="space-y-2">
                      <p className={EYEBROW}>On the evidence of</p>
                      <ul className="flex flex-wrap gap-2">
                        {one.evidence.map((item) => (
                          <li
                            key={item}
                            className="border bg-primary/5 px-3 py-1"
                          >
                            <Spoken text={item} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {ruled ? (
                    <div className="space-y-3 border-t border-dashed pt-4">
                      <Spoken text={ruled.why} />
                      <Jury courtCase={courtCase} ruled={ruled} />
                    </div>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ol>
      ) : null}

      {verdict ? (
        <section
          className="space-y-5 border-4 border-double p-5 text-center"
          style={{ borderColor: COURT.gold }}
        >
          <p className={EYEBROW}>Judgment of the court</p>
          <Stamp
            className={cn(
              "text-xl",
              TONE[verdict.overall] ?? "border-primary text-primary"
            )}
          >
            {OVERALL_WORDS[verdict.overall] ?? verdict.overall}
          </Stamp>
          <Spoken text={verdict.note} className="font-heading text-xl" />
          {verdict.sentence.length > 0 ? (
            <div className="space-y-3 border-t pt-4 text-left">
              <p className={EYEBROW}>The court orders</p>
              <ol className="space-y-3">
                {verdict.sentence.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-heading text-2xl leading-none text-primary">
                      {i + 1}
                    </span>
                    <Spoken text={step} className="min-w-0 flex-1" />
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </section>
      ) : ruling && counts.length === 0 ? (
        <section
          className="space-y-5 border-4 border-double p-5 text-center"
          style={{ borderColor: COURT.gold }}
        >
          <Stamp className="border-primary text-xl text-primary">
            Case dismissed
          </Stamp>
          <Spoken text={ruling.note} className="font-heading text-xl" />
        </section>
      ) : !ruling ? (
        <p className="border border-dashed p-5 text-center text-muted-foreground">
          The charges have not been read yet.
        </p>
      ) : null}
    </>
  )
}

/** One exhibit, with its letter on an evidence tag. */
function Tagged({
  letter,
  title,
  children,
}: {
  letter: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="border">
      <header
        className="flex items-center gap-4 p-4 sm:px-5"
        style={{ background: BOARD }}
      >
        <span
          className="flex size-14 shrink-0 -rotate-3 flex-col items-center justify-center border-2 bg-card leading-none"
          style={{ borderColor: COURT.gold }}
        >
          <span className="text-[0.5625rem] font-semibold tracking-widest uppercase">
            Exhibit
          </span>
          <span className="font-heading text-3xl text-primary">{letter}</span>
        </span>
        <h3 className="min-w-0 font-heading text-2xl leading-tight break-words">
          {title}
        </h3>
      </header>
      {children}
    </section>
  )
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((one): one is string => typeof one === "string")
    : []
}

function Found({ exhibit }: { exhibit: CourtExhibit }) {
  const payload = exhibit.payload
  if (exhibit.kind === "competitors") {
    const rivals = rivalsOf(payload)
    const names = strings(payload.names)
    const words = strings(payload.customer_words)
    return (
      <>
        <ul className="divide-y">
          {(rivals.length > 0
            ? rivals
            : names.map((name) => ({
                name,
                url: "",
                does: "",
                scale: undefined,
              }))
          ).map((rival) => (
            <li key={rival.name} className="flex gap-3 p-4 sm:px-5">
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center border font-heading text-xl"
              >
                {rival.url ? (
                  <WebsiteFavicon url={rival.url} size={24} />
                ) : (
                  rival.name.slice(0, 1).toUpperCase()
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold">
                  {rival.url ? (
                    <a
                      href={rival.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      {rival.name}
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-4 text-primary"
                      />
                    </a>
                  ) : (
                    rival.name
                  )}
                  {rival.scale && SCALES[rival.scale] ? (
                    <span className={cn(EYEBROW, "border px-2 py-0.5")}>
                      {SCALES[rival.scale]}
                    </span>
                  ) : null}
                </p>
                {rival.does ? (
                  <p className="text-muted-foreground">{rival.does}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        {rivals.length + names.length === 0 ? (
          <p className="p-5">Nothing. The search found no product here.</p>
        ) : null}
        {words.length > 0 ? (
          <div className="space-y-2 border-t p-4 sm:px-5">
            <p className={EYEBROW}>Words these customers use</p>
            <ul className="flex flex-wrap gap-2">
              {words.map((word) => (
                <li key={word} className="border bg-primary/5 px-3 py-1">
                  {word}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </>
    )
  }
  if (exhibit.kind === "stage")
    return <StageBody stage={payload as unknown as CourtStage} />
  if (exhibit.kind === "pages") return <PagesBody payload={payload} />
  const models = Array.isArray(payload.models)
    ? (payload.models as { model: string; tools: string[] }[])
    : []
  return (
    <ul className="divide-y">
      {models.map((one) => (
        <li key={one.model} className="space-y-2 p-4 sm:px-5">
          <p className="font-mono text-sm font-semibold break-all">
            {one.model.split("/").pop()}
          </p>
          {one.tools.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {one.tools.map((tool) => (
                <li key={tool} className="border bg-primary/5 px-3 py-1">
                  {tool}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              Knows nothing of this market
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

const letter = (index: number) => String.fromCharCode(65 + index)

function Evidence({ courtCase }: { courtCase: CourtCase }) {
  const files = courtCase.files ?? []
  const found = courtCase.exhibits
  if (found.length + files.length === 0)
    return (
      <p className="border border-dashed p-5 text-center text-muted-foreground">
        Nothing has been entered yet.
      </p>
    )
  return (
    <>
      {found.length > 0 ? <Part>Entered by the clerk</Part> : null}
      {found.map((exhibit, index) => (
        <Tagged
          key={`${exhibit.kind}-${index}`}
          letter={letter(index)}
          title={EXHIBITS[exhibit.kind] ?? exhibit.kind}
        >
          <Found exhibit={exhibit} />
        </Tagged>
      ))}
      {files.length > 0 ? <Part>Brought by the defense</Part> : null}
      {files.map((file, index) => (
        <Tagged
          key={file.id}
          letter={letter(found.length + index)}
          title={file.name}
        >
          <Spoken
            className="p-4 sm:px-5"
            text={file.summary ?? file.note ?? "The court is still reading it."}
          />
        </Tagged>
      ))}
    </>
  )
}

const STAGES: Record<string, string> = {
  hearing: "The hearing",
  charges: "The charges",
  prosecution: "Cross-examination",
  defense: "The defense",
  deliberation: "The jury",
  verdict: "The verdict",
}

function Transcript({ courtCase }: { courtCase: CourtCase }) {
  const events = courtCase.events
  if (events.length === 0)
    return (
      <p className="border border-dashed p-5 text-center text-muted-foreground">
        Nothing has been said yet.
      </p>
    )
  return (
    <ol className="space-y-4">
      {events.map((event, index) => {
        const speaker = whoSpeaks(event)
        const yours = event.role === "defendant"
        const aside = event.role === "stenographer" || event.role === "bailiff"
        return (
          <Fragment key={index}>
            {event.phase !== events[index - 1]?.phase ? (
              <li>
                <Part>{STAGES[event.phase] ?? event.phase}</Part>
              </li>
            ) : null}
            <li
              className={cn(
                "flex items-start gap-3",
                yours && "flex-row-reverse"
              )}
            >
              <span
                className={cn(
                  "flex size-11 shrink-0 items-end justify-center overflow-hidden border",
                  yours && "border-primary"
                )}
                style={{ background: BOARD }}
                aria-hidden
              >
                <Portrait
                  who={faceOf(event.role, event.text)}
                  speaking={false}
                  className="w-10"
                />
              </span>
              <div
                className={cn(
                  "min-w-0 flex-1 space-y-1 border p-3 sm:p-4",
                  yours && "border-primary bg-primary/5",
                  aside && "border-dashed"
                )}
              >
                <p className={cn(EYEBROW, yours && "text-primary")}>
                  {speaker.label}
                </p>
                <Spoken
                  text={speaker.text}
                  className={aside ? "text-sm text-muted-foreground" : ""}
                />
              </div>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

const PAGES = [
  { key: "charges", label: "Charges" },
  { key: "exhibits", label: "Exhibits" },
  { key: "transcript", label: "Transcript" },
]

// A transcript opens at its latest line.
const toEnd = (el: HTMLDivElement | null) => {
  if (el) el.scrollTop = el.scrollHeight
}

export default function Dossier({
  courtCase,
  menu,
  onOpen,
}: {
  courtCase: CourtCase
  /** What can be done to the case itself. */
  menu: React.ReactNode
  onOpen: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState("charges")
  const at = PAGES.findIndex((one) => one.key === page)
  return (
    <Dialog.Root
      modal={false}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        onOpen(next)
        if (next) setPage("charges")
      }}
    >
      <Dialog.Trigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="absolute top-3 right-3 z-10 bg-card"
        >
          <HugeiconsIcon icon={Folder01Icon} />
          Case file
        </Button>
      </Dialog.Trigger>
      <Dialog.Content
        aria-describedby={undefined}
        onInteractOutside={(e) => e.preventDefault()}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return
          setOpen(false)
          onOpen(false)
        }}
        className="absolute inset-0 z-30 flex justify-center bg-[color-mix(in_oklab,var(--primary),black_72%)]/65 p-2.5 outline-none lg:p-8"
      >
        <style>{SWING}</style>
        <Tabs.Root
          value={page}
          onValueChange={setPage}
          className="flex h-full w-full max-w-3xl flex-col [perspective:2200px] motion-safe:animate-[court-folder-rise_0.35s_ease-out]"
        >
          <div className="flex items-end justify-between gap-2">
            <Tabs.List
              aria-label="Parts of the case file"
              className="flex items-end"
            >
              {PAGES.map((one) => (
                <Tabs.Trigger
                  key={one.key}
                  value={one.key}
                  style={{ "--tab": BOARD_BACK } as React.CSSProperties}
                  className="-ml-1.5 bg-(--tab) px-3.5 pt-2.5 pb-2 text-xs font-semibold tracking-widest uppercase transition-[padding,background-color] duration-300 [clip-path:polygon(9px_0,calc(100%-9px)_0,100%_100%,0_100%)] first:ml-0 focus-visible:underline data-[state=active]:relative data-[state=active]:z-10 data-[state=active]:bg-[color-mix(in_oklab,var(--primary)_30%,var(--card))] data-[state=active]:pt-4 data-[state=active]:text-foreground sm:px-6 sm:text-sm"
                >
                  {one.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <Dialog.Close asChild>
              <Button
                size="icon-sm"
                variant="outline"
                className="mb-1.5 shrink-0 bg-card"
                aria-label="Close the file"
              >
                <HugeiconsIcon icon={Cancel01Icon} />
              </Button>
            </Dialog.Close>
          </div>

          <div
            className="relative min-h-0 flex-1 p-2 shadow-2xl sm:p-3"
            style={{ background: BOARD }}
          >
            {/* The sheets beneath the one being read. */}
            <div
              aria-hidden
              className="absolute inset-2 translate-x-1 translate-y-1 rotate-[0.6deg] border bg-card sm:inset-3"
            />
            <div className="relative flex h-full flex-col border bg-card text-base text-card-foreground sm:text-lg">
              <header
                className="mx-4 flex items-baseline justify-between gap-3 border-b-4 border-double py-2.5 sm:mx-8 sm:py-4"
                style={{ borderColor: COURT.gold }}
              >
                <Dialog.Title className="min-w-0 truncate font-heading text-2xl sm:text-3xl">
                  Case No. {courtCase.id}
                </Dialog.Title>
                <p className="shrink-0 text-sm text-muted-foreground">
                  {courtCase.judge_name}
                </p>
              </header>
              <div className="relative min-h-0 flex-1 [perspective:1800px]">
                {PAGES.map((one, index) => (
                  <Tabs.Content
                    key={one.key}
                    value={one.key}
                    forceMount
                    inert={one.key !== page}
                    data-at={
                      index < at ? "turned" : index === at ? "open" : "under"
                    }
                    ref={one.key === "transcript" ? toEnd : undefined}
                    className="court-page absolute inset-0 space-y-6 overflow-y-auto overscroll-contain bg-card px-4 py-5 outline-none sm:px-8"
                    style={{ zIndex: PAGES.length - index }}
                  >
                    {one.key === "charges" ? (
                      <Charges courtCase={courtCase} menu={menu} />
                    ) : one.key === "exhibits" ? (
                      <Evidence courtCase={courtCase} />
                    ) : (
                      <Transcript courtCase={courtCase} />
                    )}
                  </Tabs.Content>
                ))}
              </div>
            </div>

            {/* The front of the folder, swinging back as the file comes up. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 hidden origin-left flex-col items-center justify-center gap-2 shadow-2xl [backface-visibility:hidden] motion-safe:flex motion-safe:animate-[court-folder-swing_0.95s_cubic-bezier(0.5,0,0.2,1)_forwards]"
              style={{ background: BOARD }}
            >
              <div
                className="absolute inset-3 border-2"
                style={{ borderColor: COURT.gold }}
              />
              <p className="font-heading text-3xl sm:text-4xl">
                Your Case File
              </p>
              <p className={cn(EYEBROW, "text-foreground")}>
                Case No. {courtCase.id}
              </p>
            </div>
          </div>
        </Tabs.Root>
      </Dialog.Content>
    </Dialog.Root>
  )
}
