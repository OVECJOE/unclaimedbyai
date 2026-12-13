"use client"

// One case, on one screen: where it stands, the one thing the court needs
// from you, and the verdict first once there is one. The hearing and the
// jury run in the background at the API; the trial is turn by turn.
import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { toastApiError } from "@/lib/api-errors"
import { useEventStream } from "@/lib/use-event-stream"
import { useMedia } from "@/lib/use-media"
import {
  adjournCourt,
  restCount,
  answerCase,
  askForVerdict,
  bringToOrder,
  courtStreamUrl,
  getCourt,
  publishCase,
  resumeCourt,
  serveEvidence,
  unpublishCase,
  type CourtCase,
  type Speaking,
} from "@/lib/court"
import Answerback, { CaseHistory } from "./answerback"
import CaseMenu from "./delete-case"
import { stepOf } from "./labels"
import { EvidenceTray } from "./files"
import {
  ListeningCard,
  ReplyCard,
  ResumeCard,
  StartTrialCard,
  WorkingCard,
} from "./move"
import CourtProgress from "./progress"
import CourtBench from "./bench"
import VerdictSheet from "./verdict-sheet"
import type { CardKind } from "./room/stage"
import { rivalsOf } from "./rivals"
import { RivalsProvider } from "./spoken"
import { Exhibits, Record } from "./record"
import {
  ClarifyCard,
  DismissedCard,
  PublishPanel,
  VerdictCard,
} from "./verdict"

// The room is three-dimensional and heavy, so it is fetched only here and only
// in the browser.
const CourtStage = dynamic(() => import("./room/stage"), {
  ssr: false,
  loading: () => (
    <p className="py-24 text-center text-sm text-muted-foreground">
      Setting the room
    </p>
  ),
})

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

/** The idea itself, kept short unless the person wants all of it. */
function Brief({
  text,
  menu,
}: {
  text: string
  /** Case actions, shown beside the heading when there are any. */
  menu?: React.ReactNode
}) {
  const [all, setAll] = useState(false)
  const long = text.length > 240
  return (
    <div className="space-y-1 border bg-card p-4">
      <div className="-my-1 flex items-center justify-between gap-2">
        <p className="text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase">
          The idea
        </p>
        {menu ? <span className="-mr-2">{menu}</span> : null}
      </div>
      <p
        className={`font-heading text-xl leading-snug ${long && !all ? "line-clamp-3" : ""}`}
      >
        {text}
      </p>
      {long ? (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="text-sm underline underline-offset-4"
        >
          {all ? "Show less" : "Show all"}
        </button>
      ) : null}
    </div>
  )
}

export default function Courtroom({
  initial,
  nextCase = "/dashboard/court/new",
  readOnly = false,
  crumbs,
}: {
  initial: CourtCase
  nextCase?: string
  /** The public docket: anyone may read, nobody may act. */
  readOnly?: boolean
  /** The dashboard's breadcrumb, when the court sits inside it. */
  crumbs?: React.ReactNode
}) {
  const [courtCase, setCourtCase] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [lost, setLost] = useState(false)
  // A browser that cannot draw the room gets the page as a drawing and cards.
  const [flat, setFlat] = useState(false)
  const wide = useMedia("(min-width: 1024px)")

  /** Run one court action. True when the court took it, so a form can
   *  clear itself only then. */
  async function act(
    label: string,
    run: () => Promise<CourtCase>
  ): Promise<boolean> {
    setBusy(label)
    try {
      setCourtCase(await run())
      return true
    } catch (error) {
      toastApiError(error, "The court could not continue. Try again.")
      return false
    } finally {
      setBusy(null)
    }
  }

  const rebutting = !!courtCase.rebutting
  const working =
    courtCase.state === "hearing" || courtCase.deliberating || rebutting
  const waiting = working || courtCase.thinking
  const over = courtCase.state === "closed"
  const live = !readOnly && !(over && !courtCase.thinking && !rebutting)

  // The court talks to this page over one open connection: the case
  // whenever it changes, and the prosecutor's reply as it is written.
  const [speaking, setSpeaking] = useState<Speaking | null>(null)
  const status = useEventStream(
    live ? courtStreamUrl(courtCase.id) : null,
    {
      case: (data) => setCourtCase(data as CourtCase),
      typing: (data) => setSpeaking(data as Speaking | null),
    },
    // The server rests a connection after ten minutes: open it again.
    live
  )

  // Only when the stream cannot be held does the page ask on a timer.
  const fallback = live && status === "down" && waiting
  useEffect(() => {
    if (!fallback) return
    let cancelled = false
    const watch = async () => {
      setLost(false)
      for (let attempt = 0; attempt < 200 && !cancelled; attempt += 1) {
        await new Promise((resolve) =>
          setTimeout(resolve, attempt < 30 ? 2000 : 5000)
        )
        if (cancelled) return
        try {
          const fresh = await getCourt(courtCase.id)
          if (cancelled) return
          setCourtCase(fresh)
          if (
            fresh.state !== "hearing" &&
            !fresh.deliberating &&
            !fresh.rebutting &&
            !fresh.thinking
          )
            return
        } catch {
          // A missed answer is not a verdict: keep watching.
        }
      }
      if (!cancelled) setLost(true)
    }
    void watch()
    return () => {
      cancelled = true
    }
  }, [courtCase.id, fallback])

  // On a phone the question sits below the stage. When the court starts
  // replying, take the page back up to it so the reply is seen being given.
  const replying = courtCase.thinking && !readOnly
  useEffect(() => {
    if (!replying || !flat) return
    if (window.matchMedia("(min-width: 768px)").matches) return
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [replying, flat])

  const verdict = courtCase.ruling?.verdict
  const dismissedAtHearing = courtCase.state === "closed" && !verdict
  const finished = !!verdict || dismissedAtHearing
  const step = stepOf(courtCase)
  const openOrder = (courtCase.orders ?? []).find(
    (order) => order.state === "open"
  )
  const dismissed =
    dismissedAtHearing || (!!verdict && verdict.overall === "dismissed")
  const id = courtCase.id
  // A short reply card stays on screen while the long record scrolls beside
  // it. Tall cards (the charges, the jury form) scroll with the page instead.
  // The jury was sent out and came back with nothing: the closing speeches are
  // done, so what is left is to send it out again.
  const directed = courtCase.events.some(
    (one) => one.role === "judge" && one.text.startsWith("Members of the jury")
  )
  const pinned =
    !readOnly &&
    !finished &&
    (courtCase.state === "adjourned"
      ? !!openOrder
      : courtCase.state === "trial" &&
        (!!courtCase.question ||
          (courtCase.phase === "deliberation" &&
            !courtCase.deliberating &&
            !directed)))

  function move() {
    // A rebuttal that stalls falls back to the verdict, where it can be made again.
    if (rebutting && !courtCase.stalled) {
      return (
        <WorkingCard
          title="The judge is weighing your rebuttal."
          detail="Only the counts it touches are tried again. About a minute."
          stalled={false}
          retryLabel=""
          busy={busy}
          onRetry={() => {}}
        />
      )
    }
    if (verdict && !flat && !wide) {
      return (
        <VerdictSheet
          courtCase={courtCase}
          verdict={verdict}
          brief={courtCase.brief}
          nextCase={nextCase}
          readOnly={readOnly}
          onCase={setCourtCase}
          extra={publish}
        />
      )
    }
    if (verdict) {
      return (
        <VerdictCard
          verdict={verdict}
          brief={courtCase.brief}
          nextCase={nextCase}
          readOnly={readOnly}
          after={
            <>
              <CaseHistory history={courtCase.history ?? []} />
              <Answerback courtCase={courtCase} onCase={setCourtCase} />
            </>
          }
        />
      )
    }
    if (dismissedAtHearing && courtCase.ruling?.clarify) {
      return <ClarifyCard courtCase={courtCase} readOnly={readOnly} />
    }
    if (dismissedAtHearing) {
      return (
        <DismissedCard
          courtCase={courtCase}
          nextCase={nextCase}
          readOnly={readOnly}
        />
      )
    }
    if (readOnly) return null

    if (courtCase.state === "hearing") {
      return (
        <WorkingCard
          title="The clerk is searching the market."
          detail={
            lost
              ? "This is taking longer than usual. Refresh the page to check again."
              : "It looks up who already builds this and what AI already knows, then the grand jury decides if there is a case. About a minute. You can leave this page; the case waits here."
          }
          stalled={courtCase.stalled}
          retryLabel="Start the hearing again"
          busy={busy}
          onRetry={() => void act("Starting again.", () => resumeCourt(id))}
        />
      )
    }
    if (courtCase.deliberating) {
      return (
        <WorkingCard
          title="The jury is out."
          detail={
            lost
              ? "This is taking longer than usual. Refresh the page to check again."
              : "The jurors are voting, then the judge rules on each count. About a minute."
          }
          stalled={courtCase.stalled}
          retryLabel="Ask for the verdict again"
          busy={busy}
          onRetry={() => void act("Asking again.", () => askForVerdict(id))}
        />
      )
    }
    if (courtCase.thinking && !courtCase.question && !courtCase.stalled) {
      return (
        <ListeningCard
          speaking={speaking}
          working={
            courtCase.phase === "charges" || courtCase.phase === "hearing"
              ? "The prosecutor is preparing the first question."
              : "The prosecutor is reading your answer."
          }
        />
      )
    }
    if (courtCase.state === "adjourned") {
      if (openOrder) {
        return (
          <ReplyCard
            eyebrow="The judge asks you to bring evidence"
            question={openOrder.ask}
            placeholder="Bring what was asked for, with real numbers and names."
            submit="Hand it to the court"
            busyText="The court is reading what you brought."
            busy={busy}
            allowEmpty={(courtCase.files ?? []).some(
              (file) =>
                file.order_id === openOrder.id && file.state !== "failed"
            )}
            extra={
              <EvidenceTray
                courtCase={courtCase}
                orderId={openOrder.id}
                onCase={setCourtCase}
                disabled={busy !== null}
              />
            }
            onSend={(text) =>
              act("Bringing the evidence in.", () =>
                serveEvidence(id, openOrder.id, text)
              )
            }
          />
        )
      }
      return (
        <ResumeCard
          heading={
            courtCase.phase === "hearing"
              ? "The hearing did not finish."
              : "The trial is paused."
          }
          detail={
            courtCase.phase === "hearing"
              ? "Nothing is lost. The court can take it up again."
              : "The case keeps its number and its place."
          }
          busy={busy}
          onResume={() =>
            void act("Picking the trial back up.", () => resumeCourt(id))
          }
        />
      )
    }
    if (courtCase.phase === "hearing" && courtCase.ruling?.indict) {
      return (
        <StartTrialCard
          courtCase={courtCase}
          busy={busy}
          onStart={() =>
            void act("Calling the court to order.", () => bringToOrder(id))
          }
        />
      )
    }
    if (courtCase.phase === "deliberation" && directed) {
      return (
        <ResumeCard
          heading="The jury has not reached a verdict."
          detail="Both sides have spoken. Nothing is lost: send the jury out again."
          label="Send the jury out again"
          busy={busy}
          onResume={() =>
            void act("Sending the jury out.", () => askForVerdict(id))
          }
        />
      )
    }
    if (courtCase.phase === "deliberation") {
      const speech = courtCase.events.findLast(
        (one) => one.role === "prosecutor"
      )
      return (
        <ReplyCard
          eyebrow="The prosecutor has closed. Now you"
          question={
            speech?.text ??
            "The prosecution has closed. The last word is yours."
          }
          placeholder="Tell the jury why the charges do not stand. You can also rest without a speech."
          submit="Rest my case"
          busyText="The jury is taking its seats."
          busy={busy}
          allowEmpty
          onSend={(text) =>
            act("Resting your case.", () => askForVerdict(id, text))
          }
        />
      )
    }
    if (courtCase.question) {
      const defense = courtCase.phase === "defense"
      return (
        <ReplyCard
          eyebrow={
            defense
              ? "The judge asks for your defense"
              : `The prosecutor asks about count ${courtCase.count ?? 1}`
          }
          question={courtCase.question}
          placeholder="Answer in your own words. Real names and numbers help."
          submit="Answer"
          busyText="The court is reading your answer."
          busy={busy}
          extra={
            <EvidenceTray
              courtCase={courtCase}
              onCase={setCourtCase}
              disabled={busy !== null}
            />
          }
          onSend={(text) =>
            act("The court is considering your answer.", () =>
              answerCase(id, text)
            )
          }
          onAdjourn={() =>
            void act("Pausing the trial.", () => adjournCourt(id))
          }
          onRest={
            defense
              ? undefined
              : () => void act("Resting the count.", () => restCount(id))
          }
        />
      )
    }
    // In trial with nothing asked: the court lost its place. Pausing and
    // resuming makes it ask again.
    return (
      <ResumeCard
        heading="The court lost its place."
        detail="Nothing is lost. Nudge it and the next question will come."
        busy={busy}
        onResume={() =>
          void act("Nudging the court.", async () => {
            await adjournCourt(id)
            return resumeCourt(id)
          })
        }
      />
    )
  }

  const rivals = rivalsOf(
    courtCase.exhibits.find((one) => one.kind === "competitors")?.payload ?? {}
  )

  const publish =
    !readOnly && dismissed && finished ? (
      <PublishPanel
        courtCase={courtCase}
        busy={busy}
        onPublish={() =>
          void act("Publishing the case.", () => publishCase(id))
        }
        onUnpublish={() => void act("Taking it down.", () => unpublishCase(id))}
      />
    ) : null

  // On a phone the verdict is a bottom sheet that carries its own publish panel.
  const inSheet = !!verdict && !flat && !wide && !rebutting
  // What sort of card move() is holding out, for the room to place it.
  const card = move()
  // The court is still finishing its turn: whatever it has asked waits behind
  // the listening card until the turn is over, so a question is never shown
  // and then taken back behind its button.
  const kind: CardKind =
    !finished &&
    !readOnly &&
    !working &&
    courtCase.thinking &&
    !courtCase.stalled
      ? "listening"
      : pinned && !courtCase.deliberating
        ? "reply"
        : "other"

  const menu =
    !readOnly && courtCase.deletable ? (
      <CaseMenu
        id={courtCase.id}
        brief={courtCase.brief}
        goTo="/dashboard/court"
      />
    ) : null
  const brief = <Brief text={courtCase.brief} menu={menu} />
  const progress =
    step !== null && !finished ? <CourtProgress step={step} /> : null
  // The button that brings the card up in the room. Cards that only report
  // have none and are simply shown.
  const cta =
    rebutting && !courtCase.stalled
      ? null
      : finished
        ? verdict
          ? "See the verdict"
          : "See the ruling"
        : readOnly || working || courtCase.thinking || courtCase.stalled
          ? null
          : kind === "reply"
            ? courtCase.phase === "deliberation"
              ? "Your closing speech"
              : courtCase.question && courtCase.state === "trial"
                ? "Answer"
                : "Bring evidence"
            : courtCase.phase === "hearing" && courtCase.ruling?.indict
              ? "Read the charges"
              : null
  const refresh =
    lost && !readOnly && waiting ? (
      <Button variant="outline" onClick={() => window.location.reload()}>
        Refresh the case
      </Button>
    ) : null

  if (!flat) {
    return (
      <RivalsProvider rivals={rivals}>
        <CourtStage
          courtCase={courtCase}
          speaking={speaking}
          card={
            card || publish || refresh ? (
              <div className="space-y-3">
                {card}
                {inSheet ? null : publish}
                {refresh}
              </div>
            ) : null
          }
          kind={kind}
          cta={cta}
          sheet={!!verdict && !rebutting}
          menu={menu}
          readOnly={readOnly}
          onUnavailable={() => setFlat(true)}
        />
      </RivalsProvider>
    )
  }

  // Without 3D: the drawn bench, and the cards down the page.
  return (
    <RivalsProvider rivals={rivals}>
      <section className="px-4 py-5 md:py-12">
        <div className="mx-auto max-w-7xl space-y-4 md:space-y-6">
          {crumbs}
          <header className="space-y-3">
            <p className={EYEBROW}>
              Case No. {courtCase.id}, judged by {courtCase.judge_name}
            </p>
            <h1 className="font-heading text-3xl text-balance sm:text-5xl">
              {readOnly
                ? "An idea the court dismissed."
                : "Your idea on trial."}
            </h1>
          </header>

          <CourtBench courtCase={courtCase} speaking={speaking} />

          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:grid-rows-[auto_1fr]">
            <div className="max-lg:order-2 lg:col-start-2 lg:row-start-1">
              {brief}
            </div>
            <div
              className={`space-y-4 max-lg:order-1 md:space-y-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 ${
                pinned ? "lg:sticky lg:top-6" : ""
              }`}
            >
              {progress}
              {card}
              {publish}
            </div>
            <div className="space-y-6 max-lg:order-3 lg:col-start-2 lg:row-start-2">
              <Exhibits courtCase={courtCase} />
              {finished ? null : (
                <Record courtCase={courtCase} finished={finished} />
              )}
            </div>
          </div>

          {finished ? (
            <div className="max-w-3xl">
              <Record courtCase={courtCase} finished={finished} />
            </div>
          ) : null}

          {refresh}
        </div>
      </section>
    </RivalsProvider>
  )
}
