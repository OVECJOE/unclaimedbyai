"use client"

// The case, played out in a courtroom you can look around. Everything said and
// shown here is the case's own: who is speaking and their words, the gavel,
// the scales, and the one card the court needs from you.
//
// The room is the whole screen between the app's own bars, and the page does not
// scroll: it is played, not read. On a wide screen a question is answered on
// your own lectern and other cards stand to the right; on a phone each card
// rises from the bottom of the room when you ask for it. Everything else about
// the case is in the case file, a folder opened inside the room.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { playSound } from "@/lib/sound/engine"
import type { CourtCase, Speaking } from "@/lib/court"
import { cn } from "@/lib/utils"
import { LABELS, nowSpeaking, seatOf, type Seat } from "../bench"
import { OVERALL_WORDS, STEPS, stepOf, VERDICT_WORDS } from "../labels"
import { balloon } from "./balloon"
import { Block } from "./block"
import Cover from "./cover"
import Dossier from "./dossier"
import { JURORS, useEnding } from "./ending"
import Said, { clip, words } from "./said"
import { Staged } from "./staged"
import type { Shot, Speaker, World } from "./world"

/** What sort of card the court is holding out. */
export type CardKind = "reply" | "listening" | "other"

/** Where the room stands: under the dashboard's bars, or the public header. */
export const FRAME = {
  app: "fixed inset-x-0 top-14 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 overflow-hidden bg-card md:top-0 md:bottom-0 md:left-60",
  public: "fixed inset-x-0 top-[65px] bottom-0 z-20 overflow-hidden bg-card",
}

const VOICES: Record<Seat, Speaker> = {
  judge: "bench",
  prosecutor: "counsel",
  jury: "jury",
  clerk: "none",
  you: "none",
}

// A small hop every few seconds, to say the court is waiting on you, and a
// stamp coming down on a count.
const HOP =
  "@keyframes court-hop { 0%, 72%, 88%, 100% { translate: 0 0 } 80% { translate: 0 -10px } } @keyframes court-stamp { from { opacity: 0; scale: 2.4 } to { opacity: 1; scale: 1 } }"

// How far each letter opens the mouth: wide on vowels, shut on the lips.
const shape = (letter: string) =>
  /[ao]/i.test(letter)
    ? 1
    : /[eiu]/i.test(letter)
      ? 0.65
      : /[mbp]/i.test(letter)
        ? 0
        : /[a-z0-9]/i.test(letter)
          ? 0.3
          : 0.05

/** As much of a long line as a balloon holds; the card and record have it all. */
function useMedia(query: string) {
  return useSyncExternalStore(
    (change) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", change)
      return () => list.removeEventListener("change", change)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

type Line = {
  seat: Seat
  name: string
  text: string
  juror: number
}

/** What is being said in the room right now. */
function lineOf(courtCase: CourtCase, speaking: Speaking | null): Line | null {
  const say = (seat: Seat, text: string, juror?: string): Line => ({
    seat,
    name: juror ?? LABELS[seat],
    text,
    juror: Math.max(0, JURORS.indexOf(juror ?? "")),
  })
  const live = speaking?.question || speaking?.react
  if (speaking && live) return say(seatOf(speaking.role) ?? "prosecutor", live)
  // The court has your answer and has not started its reply.
  if (courtCase.thinking) return null

  const verdict = courtCase.ruling?.verdict
  if (verdict)
    return say(
      "judge",
      `${OVERALL_WORDS[verdict.overall] ?? "The verdict is in"}. ${verdict.note}`
    )
  if (courtCase.state === "closed")
    return say(
      "judge",
      courtCase.ruling?.clarify
        ? (courtCase.ruling.note ?? "")
        : `Case dismissed. ${courtCase.ruling?.note ?? ""}`
    )
  const order = courtCase.orders?.find((one) => one.state === "open")
  if (courtCase.state === "adjourned" && order) return say("judge", order.ask)
  // Both sides close before the jury goes out: the prosecution goes first.
  if (courtCase.phase === "deliberation" && !courtCase.deliberating) {
    const speech = courtCase.events.findLast((one) => one.role === "prosecutor")
    if (speech) return say("prosecutor", speech.text)
  }
  if (courtCase.question && courtCase.state === "trial")
    return say(
      courtCase.phase === "defense" ? "judge" : "prosecutor",
      courtCase.question
    )
  const last = nowSpeaking(courtCase, null)
  if (!last || last.seat === "you") return null
  return say(last.seat, last.markdown, last.juror ?? undefined)
}

export default function CourtStage({
  courtCase,
  speaking,
  card,
  kind,
  cta,
  menu,
  readOnly,
  onUnavailable,
}: {
  courtCase: CourtCase
  speaking: Speaking | null
  card: React.ReactNode
  kind: CardKind
  /** The button that brings the card up, or null for a card that just shows. */
  cta: string | null
  /** What can be done to the case itself, filed with it. */
  menu: React.ReactNode
  readOnly: boolean
  /** This browser cannot draw the room. */
  onUnavailable: () => void
}) {
  const wide = useMedia("(min-width: 1024px)")
  const still = useMedia("(prefers-reduced-motion: reduce)")
  const room = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const outline = useRef<SVGGElement>(null)
  const world = useRef<World | null>(null)
  // The card's own element: it moves between the side and the lectern without
  // being rebuilt, so nothing typed into it is lost.
  const [paper] = useState(() => document.createElement("div"))

  // The case file is shown shut the first time, and not again this visit.
  const seenKey = `court-open:${courtCase.id}`
  const [skip] = useState(
    () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem(seenKey) !== null
  )
  const [round, setRound] = useState(0)
  const [ready, setReady] = useState(false)
  const [wanted, setWanted] = useState(false)
  const [uncovered, setUncovered] = useState(skip)
  const [phase, setPhase] = useState<"shut" | "rising" | "sitting">(
    skip ? "sitting" : "shut"
  )
  const stageBox = useRef<HTMLDivElement>(null)
  const hud = useRef<HTMLDivElement>(null)

  // The judge closing a count is heard before the next question takes over.
  const [closing, setClosing] = useState<string | null>(null)
  const ending = useEnding(courtCase, phase === "sitting" && ready)
  const beat = ending.beat
  const line =
    beat ??
    (closing
      ? { seat: "judge" as const, name: LABELS.judge, text: closing, juror: 0 }
      : lineOf(courtCase, speaking))
  const verdict = courtCase.ruling?.verdict
  const [openedFor, setOpenedFor] = useState<string | null>(null)
  const cardKey = `${courtCase.state} ${courtCase.phase} ${cta} ${
    courtCase.question ??
    courtCase.orders?.find((one) => one.state === "open")?.id ??
    ""
  }`
  const broughtUp = cta !== null && openedFor === cardKey
  const answering = kind === "reply" && broughtUp
  const sitting = phase === "sitting" && ready

  // ---- Building the room ---------------------------------------------------
  const unavailable = useRef(onUnavailable)
  const standing = useRef(skip)
  useEffect(() => {
    unavailable.current = onUnavailable
  }, [onUnavailable])
  useEffect(() => {
    let gone = false
    void import("./world")
      .then(async ({ build }) => {
        if (gone || !canvas.current) return
        const built = await build({
          canvas: canvas.current,
          layer: layer.current!,
          paper,
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onLost: () => {
            standing.current = true
            setReady(false)
            setRound((n) => n + 1)
          },
        })
        if (gone) return built.dispose()
        if (standing.current) built.open(true)
        world.current = built
        setReady(true)
      })
      .catch((error: unknown) => {
        console.error(error)
        if (!gone) unavailable.current()
      })
    return () => {
      gone = true
      world.current?.dispose()
      world.current = null
    }
  }, [paper, round])

  // ---- The page holds still ------------------------------------------------
  useEffect(() => {
    const html = document.documentElement
    const before = [html.style.overflow, html.style.overscrollBehavior]
    window.scrollTo(0, 0)
    html.style.overflow = "hidden"
    html.style.overscrollBehavior = "none"
    // A phone's keyboard covers the page without resizing it: end the room
    // where the keyboard begins.
    const view = window.visualViewport
    const fit = () => {
      const el = stageBox.current
      if (!el || !view) return
      const hidden = window.innerHeight - view.height - view.offsetTop
      el.style.bottom = hidden > 120 ? `${hidden}px` : ""
    }
    view?.addEventListener("resize", fit)
    view?.addEventListener("scroll", fit)
    return () => {
      ;[html.style.overflow, html.style.overscrollBehavior] = before
      view?.removeEventListener("resize", fit)
      view?.removeEventListener("scroll", fit)
    }
  }, [])

  // ---- The balloon follows whoever is talking ------------------------------
  const freeRight = useRef(0)
  useEffect(() => {
    const w = world.current
    if (!ready || !w) return
    // Where the balloon hangs. It stays put while the speaker sways, and only
    // the tail follows them.
    let hung = { left: -999, top: -999, width: 0 }
    let last = ""
    w.onHead((x, y, r) => {
      const el = bubble.current
      const box = room.current
      if (!el || !box || !outline.current) return
      if (el.classList.contains("invisible")) return
      const width = el.offsetWidth
      const height = el.offsetHeight
      const key = `${x.toFixed(3)} ${y.toFixed(3)} ${box.clientWidth} ${box.clientHeight} ${height} ${freeRight.current}`
      if (key === last) return
      last = key
      const W = box.clientWidth
      const free = W - freeRight.current
      const nobody = x < 0
      const face = { x: x * W, y: y * box.clientHeight, r: r * W }
      // Just above their head and a little to the left of it.
      const left =
        W < 640 || nobody
          ? (free - width) / 2
          : Math.max(20, Math.min(free - width - 28, face.x - width * 0.72))
      // Never over the case's heading at the top of the room.
      const roof = (hud.current?.offsetHeight ?? 0) + 18
      const top = nobody
        ? roof
        : Math.max(roof, face.y - face.r * 1.2 - (W < 640 ? 24 : 52) - height)
      if (
        hung.width !== width ||
        Math.abs(hung.left - left) > 28 ||
        Math.abs(hung.top - top) > 28
      )
        hung = { left, top, width }
      el.style.transform = `translate(${hung.left}px, ${hung.top}px)`
      const tip = nobody
        ? { x: width / 2, y: height }
        : {
            x: face.x - hung.left,
            y: Math.max(height + 16, face.y - face.r * 1.15 - hung.top),
          }
      for (const path of outline.current.children)
        path.setAttribute("d", balloon(width, height, tip))
    })
  }, [ready])

  // ---- Which card is up ------------------------------------------------------
  // A question waits behind a button so it is first seen being asked; on a
  // phone every card with something to do does, so the room is seen first.
  // Replies being written are spoken, not carded.
  const behindButton =
    !beat && cta !== null && !broughtUp && (!wide || kind === "reply")
  const cardShown =
    !beat &&
    !!card &&
    phase === "sitting" &&
    !behindButton &&
    kind !== "listening"
  const drawer = cardShown && !wide

  // ---- Saying the line, a letter at a time ---------------------------------
  // With the question on your sheet, nobody repeats it.
  const shown =
    sitting && line && !answering && !drawer
      ? clip(line.text, wide ? 260 : 170)
      : ""
  const target = words(shown)
  const seat = line?.seat
  const juror = line?.juror ?? 0
  const [said, setSaid] = useState("")
  const spoken = useRef("")
  const spokenFor = useRef("")
  useEffect(() => {
    const w = world.current
    if (!w || !target || !seat) {
      w?.mouth(0)
      w?.talk(false)
      return
    }
    w.speak(VOICES[seat], juror)
    // A reply being written grows the same line; anything else starts afresh.
    const fresh = !target.startsWith(spoken.current)
    const opening = spokenFor.current !== `${seat}`
    spokenFor.current = `${seat}`
    if (fresh || opening) spoken.current = ""
    if (still) {
      spoken.current = target
      const id = window.setTimeout(() => setSaid(target))
      return () => clearTimeout(id)
    }
    let timer = 0
    const next = () => {
      if (spoken.current.length >= target.length) {
        w.mouth(0)
        timer = window.setTimeout(() => w.talk(false), 1200)
        return
      }
      // A reply that arrives in lumps is caught up with, not trailed.
      const step = target.length - spoken.current.length > 60 ? 3 : 1
      spoken.current = target.slice(0, spoken.current.length + step)
      setSaid(spoken.current)
      const letter = spoken.current.at(-1)!
      w.mouth(shape(letter))
      timer = window.setTimeout(next, /[,.?!]/.test(letter) ? 260 : 42)
    }
    // Let the camera arrive before a new speaker starts.
    timer = window.setTimeout(
      () => {
        setSaid(spoken.current)
        if (seat === "prosecutor") w.talk(true)
        next()
      },
      opening ? 900 : fresh ? 300 : 0
    )
    return () => clearTimeout(timer)
  }, [target, seat, juror, still])

  // ---- Where the card lies, and where the camera looks ----------------------
  const [onLectern, setOnLectern] = useState(false)
  const [sideHeight, setSideHeight] = useState(0)
  useEffect(() => {
    const holder = side.current?.parentElement
    if (!holder) return
    const watch = new ResizeObserver(() => setSideHeight(holder.offsetHeight))
    watch.observe(holder)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    const w = world.current
    const host = side.current
    if (!host) return
    if (!paper.isConnected) host.appendChild(paper)
    if (!w || !ready) return
    const fits = paper.offsetHeight <= (room.current?.clientHeight ?? 0) * 0.74
    const lay = wide && kind === "reply" && answering && (onLectern || fits)
    if (lay !== onLectern) {
      const id = window.setTimeout(() => setOnLectern(lay))
      return () => clearTimeout(id)
    }
    w.lectern(lay)
    if (!lay && paper.parentElement !== host) host.appendChild(paper)
    const right = wide && cardShown && !lay ? host.offsetWidth : 0
    freeRight.current = right
    w.clear(
      right,
      wide || drawer ? 0 : (hud.current?.offsetHeight ?? 0),
      drawer ? sideHeight : 0
    )
  }, [
    ready,
    wide,
    kind,
    answering,
    onLectern,
    cardShown,
    drawer,
    sideHeight,
    paper,
    target,
  ])

  const shot: Shot = beat
    ? beat.shot
    : onLectern
      ? "answer"
      : !seat
        ? "court"
        : VOICES[seat] === "bench"
          ? "bench"
          : VOICES[seat] === "counsel"
            ? "ask"
            : VOICES[seat] === "jury" || courtCase.deliberating
              ? "jury"
              : "court"
  useEffect(() => {
    const w = world.current
    if (!w || phase === "shut") return
    if (phase === "rising") return w.cut("wide")
    w.cut(shot)
    w.ask(shot === "ask")
  }, [ready, phase, shot])

  // The gavel falls each time the judge speaks a new line.
  const judgeLines = courtCase.events.filter(
    // The ending strikes the gavel itself.
    (one) => one.role === "judge" && one.phase !== "verdict"
  ).length
  const heard = useRef(judgeLines)
  const [knock, setKnock] = useState(0)
  useEffect(() => {
    if (judgeLines > heard.current) {
      world.current?.strike()
      playSound("gavel", String(judgeLines))
      const id = window.setTimeout(() => setKnock((n) => n + 1), 420)
      heard.current = judgeLines
      return () => clearTimeout(id)
    }
    heard.current = judgeLines
  }, [judgeLines])

  // The scales settle where the court has come out.
  const score = verdict
    ? verdict.overall === "dismissed"
      ? 1
      : verdict.overall === "guilty"
        ? -1
        : 0
    : courtCase.state === "closed" && !courtCase.ruling?.clarify
      ? 1
      : 0
  const settled = !beat || !!beat.scales
  useEffect(() => {
    if (ready) world.current?.weigh(settled ? score : 0)
  }, [score, settled, ready])

  const standingUp = !!beat?.standing
  useEffect(() => {
    if (ready) world.current?.rise(standingUp)
  }, [standingUp, ready])

  // The gavel falls on each ruling, and on the sentence.
  const gavel = beat?.gavel ? ending.key : ""
  useEffect(() => {
    if (!gavel) return
    world.current?.strike()
    playSound("gavel", gavel)
    const id = window.setTimeout(() => setKnock((n) => n + 1), 420)
    return () => clearTimeout(id)
  }, [gavel])

  const timers = useRef<number[]>([])
  useEffect(() => {
    const queue = timers.current
    return () => queue.forEach(clearTimeout)
  }, [])

  const closed = courtCase.events.filter(
    (one) =>
      one.role === "judge" &&
      one.text.endsWith("goes to the jury as it stands.")
  )
  const closedSeen = useRef(closed.length)
  const lastClosed = closed.at(-1)?.text ?? ""
  useEffect(() => {
    if (closed.length <= closedSeen.current) return
    closedSeen.current = closed.length
    const show = window.setTimeout(() => setClosing(lastClosed))
    const hide = window.setTimeout(
      () => setClosing(null),
      // Long enough to be typed out and read.
      lastClosed.length * 50 + 2500
    )
    timers.current.push(show, hide)
  }, [closed.length, lastClosed])

  useEffect(() => {
    if (courtCase.deliberating) world.current?.murmur()
  }, [courtCase.deliberating, courtCase.events.length])

  const open = useCallback(() => {
    sessionStorage.setItem(seenKey, "1")
    world.current!.open(false)
    standing.current = true
    setPhase("rising")
    timers.current.push(window.setTimeout(() => setPhase("sitting"), 5200))
  }, [seenKey])
  // Asked to open before the court had arrived: open the moment it has.
  useEffect(() => {
    if (!wanted || !ready || phase !== "shut") return
    const id = window.setTimeout(open)
    return () => clearTimeout(id)
  }, [wanted, ready, phase, open])

  function bringUp() {
    setOpenedFor(cardKey)
    // On a touch screen the keyboard waits to be asked for.
    if (kind === "reply" && window.matchMedia("(pointer: fine)").matches)
      timers.current.push(
        window.setTimeout(
          () => paper.querySelector("textarea")?.focus({ preventScroll: true }),
          1500
        )
      )
  }

  const ballooning = !!target && !!said
  // While the counts are still being read, the case is not yet over.
  const step = beat && verdict ? STEPS.length - 1 : stepOf(courtCase)
  const counts = courtCase.ruling?.counts ?? []

  return (
    <div
      ref={stageBox}
      data-court-stage
      className={FRAME[readOnly ? "public" : "app"]}
    >
      <style>{HOP}</style>
      <h1 className="sr-only">
        {readOnly ? "An idea the court dismissed" : "Your idea on trial"}, case
        number {courtCase.id}
      </h1>
      <div ref={room} className="absolute inset-0">
        <canvas
          key={round}
          ref={canvas}
          className="size-full cursor-grab touch-none active:cursor-grabbing"
          role="img"
          aria-label="A courtroom: the judge at the bench, the prosecutor before you and the jury to one side"
        />
        <div ref={layer} className="pointer-events-none absolute inset-0" />

        {!ready ? (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Setting the room
          </p>
        ) : null}

        {/* The balloon repeats what the card and the record already hold, so
            it is not read out twice. */}
        <div
          ref={bubble}
          aria-hidden
          inert
          className={cn(
            "pointer-events-none absolute top-0 left-0 w-[min(26rem,calc(100%-2.5rem))] px-5 pt-6 pb-4 text-card-foreground sm:px-7 sm:pt-8 sm:pb-6",
            !ballooning && "invisible"
          )}
        >
          <svg className="absolute inset-0 size-full overflow-visible">
            <g
              ref={outline}
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="stroke-foreground"
            >
              <path
                transform="translate(8 8)"
                className="fill-primary stroke-primary"
              />
              <path className="fill-card" />
            </g>
          </svg>
          <p className="absolute -top-3.5 left-4 -rotate-3 border-2 border-foreground bg-primary px-3 py-0.5 text-[0.6875rem] font-semibold tracking-widest text-primary-foreground uppercase sm:-top-4 sm:left-5 sm:py-1 sm:text-xs">
            {line?.name}
          </p>
          <div className="relative font-heading text-base leading-snug text-pretty sm:text-xl">
            <Said
              text={shown}
              progress={
                target.startsWith(said) ? said.length / (target.length || 1) : 0
              }
            />
          </div>
        </div>

        {knock > 0 && seat === "judge" && !beat?.stamp ? (
          <span
            key={knock}
            aria-hidden
            className="court-sfx pointer-events-none absolute right-5 bottom-32 font-heading text-4xl font-semibold text-primary uppercase italic sm:text-6xl"
          >
            Knock!
          </span>
        ) : null}

        {behindButton && sitting ? (
          <div className="absolute inset-x-0 bottom-8 flex justify-center motion-safe:animate-[court-hop_2.4s_ease-in-out_infinite]">
            <Block loud onClick={bringUp}>
              {cta}
            </Block>
          </div>
        ) : null}

        {sitting && beat?.stamp ? (
          <p
            key={ending.key}
            role="status"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-28 mx-auto w-fit -rotate-6 border-4 bg-card px-5 py-2 text-center font-heading text-3xl font-semibold tracking-wide uppercase motion-safe:animate-[court-stamp_0.35s_cubic-bezier(0.6,0,1,1)_both] sm:text-5xl",
              beat.stamp.verdict === "guilty"
                ? "border-destructive text-destructive"
                : beat.stamp.verdict === "dismissed"
                  ? "border-primary text-primary"
                  : "border-foreground text-foreground"
            )}
          >
            <span className="block text-xs tracking-widest">
              Count {beat.stamp.count}
            </span>
            {VERDICT_WORDS[beat.stamp.verdict] ?? beat.stamp.verdict}
          </p>
        ) : null}

        {sitting && beat?.note ? (
          <p
            role="status"
            className="absolute inset-x-4 bottom-24 mx-auto w-fit border bg-card px-4 py-2 text-center text-sm"
          >
            {beat.note}
          </p>
        ) : null}

        {sitting && beat && ending.skip ? (
          <div className="absolute inset-x-4 bottom-6 flex justify-center">
            <Button
              variant="outline"
              className="bg-card max-sm:w-full"
              onClick={ending.skip}
            >
              Skip to the verdict
            </Button>
          </div>
        ) : null}

        {sitting && !wide && kind === "listening" && !ballooning ? (
          <p
            role="status"
            className="absolute inset-x-4 bottom-8 animate-pulse border bg-card p-3 text-center text-sm"
          >
            The court is considering your answer.
          </p>
        ) : null}
      </div>

      {!uncovered ? (
        <Cover
          title={readOnly ? "A Dismissed Idea" : "Your Idea Trial"}
          idea={courtCase.brief}
          caseId={courtCase.id}
          opening={phase !== "shut"}
          waiting={wanted && !ready ? "Setting the room" : null}
          onOpen={() => (ready ? open() : setWanted(true))}
          onGone={() => setUncovered(true)}
        />
      ) : null}

      {/* The heading of the case: the way out, where it stands, and the file. */}
      <div
        ref={hud}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 space-y-2 p-3"
      >
        <div className="flex items-start justify-between gap-2">
          <Button
            asChild
            size="sm"
            variant="outline"
            className="pointer-events-auto bg-card"
          >
            <Link href={readOnly ? "/court/docket" : "/dashboard/court"}>
              <HugeiconsIcon icon={ArrowLeft01Icon} />
              {readOnly ? "The docket" : "Idea Court"}
            </Link>
          </Button>
        </div>
        {phase === "sitting" &&
        !drawer &&
        (step !== null || counts.length > 0) ? (
          <div className="mx-auto w-full max-w-md space-y-1.5 border bg-card p-2">
            {step !== null &&
            step < STEPS.length &&
            (courtCase.state !== "closed" || beat) ? (
              <>
                <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                  Step {step + 1} of {STEPS.length}:{" "}
                  <span className="text-foreground">{STEPS[step]}</span>
                </p>
                <div aria-hidden className="grid grid-cols-7 gap-1">
                  {STEPS.map((label, i) => (
                    <span
                      key={label}
                      className={cn(
                        "h-1",
                        i < step
                          ? "bg-primary"
                          : i === step
                            ? "bg-primary/40"
                            : "bg-border"
                      )}
                    />
                  ))}
                </div>
              </>
            ) : null}
            {counts.length > 0 ? (
              <ol className="grid grid-cols-3 gap-1">
                {counts.map((one) => {
                  const ruled = (beat ? ending.ruled : verdict?.counts)?.find(
                    (v) => v.count === one.count
                  )
                  const now =
                    courtCase.state === "trial" && courtCase.count === one.count
                  return (
                    <li
                      key={one.count}
                      className={cn(
                        "truncate border px-1 py-0.5 text-center text-[0.625rem] font-semibold tracking-widest uppercase",
                        now &&
                          "border-primary bg-primary text-primary-foreground",
                        ruled?.verdict === "guilty" &&
                          "border-destructive text-destructive",
                        ruled?.verdict === "dismissed" &&
                          "border-primary text-primary"
                      )}
                    >
                      {ruled
                        ? (VERDICT_WORDS[ruled.verdict] ?? ruled.verdict)
                        : `Count ${one.count}`}
                    </li>
                  )
                })}
              </ol>
            ) : null}
          </div>
        ) : null}
      </div>

      <Dossier
        courtCase={courtCase}
        menu={menu}
        onOpen={(open) => world.current?.rest(open)}
      />

      {/* The card's place when it is not on the lectern: rising from the
          bottom of a phone, standing at the right of a wide screen. */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 flex max-h-[68%] flex-col lg:top-14 lg:bottom-0 lg:left-auto lg:max-h-none lg:w-[28rem] lg:justify-center",
          // Answering needs the height: the box, the files and the actions.
          answering && "max-h-[84%]",
          !cardShown && "invisible"
        )}
      >
        {drawer && cta !== null ? (
          <Button
            size="sm"
            variant="outline"
            className="pointer-events-auto mx-3 mb-2 self-end bg-card"
            onClick={() => setOpenedFor(null)}
          >
            <HugeiconsIcon icon={ArrowDown01Icon} />
            Back to the room
          </Button>
        ) : null}
        <div
          ref={side}
          className={cn(
            "min-h-0 overflow-y-auto overscroll-contain px-3 *:mb-3 lg:px-4 lg:*:my-4",
            !onLectern && "pointer-events-auto"
          )}
        />
      </div>
      {createPortal(
        <Staged value={true}>
          <div
            className={cn(
              onLectern && "pointer-events-auto",
              !cardShown && !onLectern && "hidden"
            )}
          >
            {card}
          </div>
        </Staged>,
        paper
      )}
    </div>
  )
}
