"use client"

// The answer the whole case was for: the verdict first, each count in one
// line, and what to do next.
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import Spoken from "./spoken"
import type { CourtCase, CourtVerdict, VerdictCount } from "@/lib/court"
import {
  countTitle,
  OVERALL_WORDS,
  VERDICT_MEANING,
  VERDICT_WORDS,
  handoff,
  splitParts,
} from "./labels"

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

export const TONE: Record<string, string> = {
  guilty: "border-destructive text-destructive",
  not_proven: "border-foreground/30 text-muted-foreground",
  dismissed: "border-primary text-primary",
}

export const SEGMENT: Record<string, string> = {
  guilty: "bg-destructive",
  not_proven: "bg-foreground/30",
  dismissed: "bg-primary",
}

export function Actions({
  brief,
  nextCase,
  blocked = false,
}: {
  brief: string
  nextCase: string
  /** The court found the idea guilty: naming it now would be naming a
   *  charge that stands. */
  blocked?: boolean
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 *:grow in-data-court-stage:*:grow sm:*:grow-0">
        {blocked ? (
          <Button
            size="lg"
            className="in-data-court-stage:w-full max-sm:w-full"
            disabled
            aria-describedby="name-blocked"
          >
            Now give it a name
          </Button>
        ) : (
          <Button
            size="lg"
            className="in-data-court-stage:w-full max-sm:w-full"
            asChild
          >
            <Link href={handoff(brief)}>Now give it a name</Link>
          </Button>
        )}
        <Button
          variant={blocked ? "default" : "outline"}
          size="lg"
          className="in-data-court-stage:w-full max-sm:w-full"
          asChild
        >
          <Link href={nextCase}>Put another idea on trial</Link>
        </Button>
      </div>
      {blocked ? (
        <p id="name-blocked" className="text-sm text-muted-foreground">
          The court found the charges stand. Work through what to do next, then
          put the sharper idea on trial. Naming comes after an idea survives.
        </p>
      ) : null}
    </div>
  )
}

export function Split({
  verdict,
  count,
}: {
  verdict: CourtVerdict
  count: number
}) {
  const parts = splitParts(verdict.split, count)
  if (!parts || parts.length === 0) return null
  const total = parts.reduce((sum, one) => sum + one.votes, 0)
  return (
    <div className="space-y-1">
      <div
        className="flex h-1.5 gap-px"
        role="img"
        aria-label={parts
          .map((one) => `${one.votes} ${VERDICT_WORDS[one.kind]}`)
          .join(", ")}
      >
        {parts.map((one) => (
          <span
            key={one.kind}
            className={SEGMENT[one.kind]}
            style={{ width: `${(one.votes / total) * 100}%` }}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Jury of {total}:{" "}
        {parts
          .map((one) => `${one.votes} ${VERDICT_WORDS[one.kind].toLowerCase()}`)
          .join(", ")}
      </p>
    </div>
  )
}

const CONFIDENCE: Record<string, string> = {
  low: "Low confidence",
  medium: "Medium confidence",
  high: "High confidence",
}

/** How sure the court is of a count, what it rests on and what would move it. */
export function Weight({ count }: { count: VerdictCount }) {
  if (!count.confidence) return null
  return (
    <div className="space-y-1 text-sm text-muted-foreground">
      <p>
        <span className="font-semibold text-foreground">
          {CONFIDENCE[count.confidence]}.
        </span>{" "}
        {count.opinion || !count.sources?.length
          ? "This rests on the judge's opinion."
          : `Rests on: ${count.sources.join("; ")}.`}
      </p>
      {count.would_change ? (
        <p>
          <span className="font-semibold text-foreground">
            What would change it:
          </span>{" "}
          {count.would_change}
        </p>
      ) : null}
      {count.moved ? (
        <p>
          <span className="font-semibold text-foreground">
            The judge ruled against the jury&apos;s majority (
            {(
              VERDICT_WORDS[count.moved.from] ?? count.moved.from
            ).toLowerCase()}
            ).
          </span>{" "}
          {count.moved.why}
        </p>
      ) : null}
      {count.caveat ? (
        <p>
          <span className="font-semibold text-foreground">
            The court&apos;s own check:
          </span>{" "}
          {count.caveat}
        </p>
      ) : null}
    </div>
  )
}

/** When the jury was not of one mind, say who voted how and why. */
export function Dissent({
  verdict,
  count,
}: {
  verdict: CourtVerdict
  count: number
}) {
  const jurors = verdict.jurors ?? []
  const votes = jurors.map((one) => one.votes[String(count)])
  if (jurors.length === 0 || new Set(votes).size < 2) return null
  return (
    <Collapsible className="text-sm">
      <CollapsibleTrigger className="cursor-pointer font-semibold underline underline-offset-4">
        Why the jury disagreed
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="mt-2 space-y-1">
          {jurors.map((one) => {
            const vote = one.votes[String(count)]
            return (
              <li key={one.name}>
                <span className="font-semibold">{one.name}:</span>{" "}
                {VERDICT_WORDS[vote] ?? vote}
                {one.reasons?.[String(count)]
                  ? `, ${one.reasons[String(count)]}`
                  : ""}
              </li>
            )
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** What the court checked in its own verdict, and the plain limit of it. */
export function Checks({ verdict }: { verdict: CourtVerdict }) {
  const checks = verdict.checks ?? []
  if (checks.length === 0 && !verdict.disclaimer) return null
  return (
    <div className="space-y-2 text-sm">
      {checks.length > 0 ? (
        <Collapsible>
          <CollapsibleTrigger className="cursor-pointer font-semibold underline underline-offset-4">
            What the court checked before it ruled
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-2 space-y-1">
              {checks.map((one) => (
                <li key={one.check}>
                  <span className="font-semibold">
                    {one.ok ? "Passed" : "Not met"}: {one.check}.
                  </span>{" "}
                  {one.note}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
      {verdict.disclaimer ? (
        <p className="text-muted-foreground">{verdict.disclaimer}</p>
      ) : null}
    </div>
  )
}

/** What the defendant's rebuttal changed, and why. */
export function Rebuttal({ verdict }: { verdict: CourtVerdict }) {
  const one = verdict.rebuttal
  if (!one) return null
  return (
    <div className="space-y-2 border border-primary p-4 text-sm">
      <p className={EYEBROW}>After your rebuttal</p>
      {one.affected.length === 0 ? (
        <p>No count changes.</p>
      ) : one.changes.length === 0 ? (
        <p>
          The court tried count {one.affected.join(", ")} again. The verdict on
          it stands.
        </p>
      ) : (
        <ul className="space-y-1">
          {one.changes.map((change) => (
            <li key={change.count}>
              <span className="font-semibold">
                Count {change.count}:{" "}
                {VERDICT_WORDS[change.from] ?? change.from} became{" "}
                {(VERDICT_WORDS[change.to] ?? change.to).toLowerCase()}.
              </span>{" "}
              {change.why}
            </li>
          ))}
        </ul>
      )}
      {one.accepted ? <p>Accepted: {one.accepted}</p> : null}
      {one.rejected ? <p>Not accepted: {one.rejected}</p> : null}
    </div>
  )
}

export function VerdictCard({
  verdict,
  brief,
  nextCase,
  readOnly,
  after,
}: {
  verdict: CourtVerdict
  brief: string
  nextCase: string
  readOnly: boolean
  /** What can be done about the verdict, shown above the next steps. */
  after?: React.ReactNode
}) {
  return (
    <div className="space-y-6 border-2 border-primary bg-card p-5 sm:p-8">
      <div className="space-y-3">
        <p className={EYEBROW}>The verdict</p>
        <h2 className="font-heading text-4xl text-balance sm:text-6xl">
          {OVERALL_WORDS[verdict.overall] ?? verdict.overall}
        </h2>
        {verdict.note ? (
          <Spoken
            text={verdict.note}
            className="font-heading text-xl leading-snug text-muted-foreground"
          />
        ) : null}
      </div>

      <Rebuttal verdict={verdict} />

      <ol className="divide-y border">
        {verdict.counts.map((count) => (
          <li key={count.count} className="space-y-2 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-heading text-lg leading-snug">
                Count {count.count}: {countTitle(count)}
              </p>
              <span
                className={`border px-2 py-0.5 text-[0.6875rem] font-semibold tracking-widest uppercase ${
                  TONE[count.verdict] ?? ""
                }`}
              >
                {VERDICT_WORDS[count.verdict] ?? count.verdict}
              </span>
            </div>
            <Spoken
              text={count.why || VERDICT_MEANING[count.verdict]}
              className="text-sm"
            />
            <Weight count={count} />
            <Split verdict={verdict} count={count.count} />
            <Dissent verdict={verdict} count={count.count} />
          </li>
        ))}
      </ol>

      {verdict.orders && verdict.orders.length > 0 ? (
        <div className="space-y-2">
          <p className={EYEBROW}>What to do next</p>
          <ol className="divide-y border">
            {verdict.orders.map((one, index) => (
              <li key={one.order} className="flex gap-3 p-4">
                <span className="font-heading text-xl leading-none text-primary">
                  {index + 1}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="font-semibold">
                    {index === 0 ? "Do this first: " : ""}
                    {one.order}
                  </p>
                  {one.time ? (
                    <p className="text-sm text-muted-foreground">
                      Takes about {one.time}.
                    </p>
                  ) : null}
                  {one.success ? (
                    <p className="text-sm text-muted-foreground">
                      It worked if: {one.success}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          {verdict.first_why ? (
            <p className="text-sm text-muted-foreground">{verdict.first_why}</p>
          ) : null}
        </div>
      ) : verdict.sentence.length > 0 ? (
        <div className="space-y-2">
          <p className={EYEBROW}>What to do next</p>
          <ol className="divide-y border">
            {verdict.sentence.map((line, index) => (
              <li key={line} className="flex gap-3 p-4">
                <span className="font-heading text-xl leading-none text-primary">
                  {index + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {verdict.professional && verdict.professional.length > 0 ? (
        <div className="space-y-1 border p-4 text-sm">
          <p className={EYEBROW}>Ask a professional</p>
          <ul className="space-y-1">
            {verdict.professional.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            The court gives an opinion on the idea, never professional advice.
          </p>
        </div>
      ) : null}

      <Checks verdict={verdict} />

      {readOnly ? null : after}

      {readOnly ? (
        <Button
          size="lg"
          className="in-data-court-stage:w-full max-sm:w-full"
          asChild
        >
          <Link href="/dashboard/court/new">Put your own idea on trial</Link>
        </Button>
      ) : (
        <Actions
          brief={brief}
          nextCase={nextCase}
          blocked={verdict.overall === "guilty"}
        />
      )}
    </div>
  )
}

/** A case the court could not yet charge: what it needs, never a guess. */
export function ClarifyCard({
  courtCase,
  readOnly,
}: {
  courtCase: CourtCase
  readOnly: boolean
}) {
  const clarify = courtCase.ruling?.clarify
  if (!clarify) return null
  const heading =
    clarify.reason === "several"
      ? "Pick one idea."
      : clarify.reason === "nonsense"
        ? "This is not an idea yet."
        : "The court needs more."
  const href = `/dashboard/court/new?brief=${encodeURIComponent(courtCase.brief)}`
  return (
    <div className="space-y-5 border-2 border-primary bg-card p-5 sm:p-8">
      <p className={EYEBROW}>The hearing is over</p>
      <h2 className="font-heading text-4xl text-balance sm:text-6xl">
        {heading}
      </h2>
      {courtCase.ruling?.note ? (
        <Spoken
          text={courtCase.ruling.note}
          className="font-heading text-xl leading-snug text-muted-foreground"
        />
      ) : null}
      {clarify.ideas.length > 0 ? (
        <div className="space-y-2">
          <p className={EYEBROW}>The ideas the court found</p>
          <ul className="space-y-2">
            {clarify.ideas.map((one) => (
              <li key={one} className="border p-3">
                {one}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {clarify.questions.length > 0 ? (
        <div className="space-y-2">
          <p className={EYEBROW}>Answer these, then try again</p>
          <ul className="space-y-2">
            {clarify.questions.map((one) => (
              <li key={one} className="border p-3">
                {one}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="text-sm text-muted-foreground">
        No trial was started and nothing was charged. Nothing from this case is
        shown to anyone else.
      </p>
      {readOnly ? null : (
        <Button
          size="lg"
          className="in-data-court-stage:w-full max-sm:w-full"
          asChild
        >
          <Link href={href}>Rewrite the idea and try again</Link>
        </Button>
      )}
    </div>
  )
}

/** The grand jury found nothing to answer: the idea walks free. */
export function DismissedCard({
  courtCase,
  nextCase,
  readOnly,
}: {
  courtCase: CourtCase
  nextCase: string
  readOnly: boolean
}) {
  return (
    <div className="space-y-5 border-2 border-primary bg-card p-5 sm:p-8">
      <p className={EYEBROW}>The hearing is over</p>
      <h2 className="font-heading text-4xl text-balance sm:text-6xl">
        Case dismissed.
      </h2>
      {courtCase.ruling?.note ? (
        <Spoken
          text={courtCase.ruling.note}
          className="font-heading text-xl leading-snug text-muted-foreground"
        />
      ) : null}
      <p>
        The market has no name for this idea and nothing built to copy. The idea
        walks free, and no trial is needed.
      </p>
      {readOnly ? (
        <Button
          size="lg"
          className="in-data-court-stage:w-full max-sm:w-full"
          asChild
        >
          <Link href="/dashboard/court/new">Put your own idea on trial</Link>
        </Button>
      ) : (
        <Actions brief={courtCase.brief} nextCase={nextCase} />
      )}
    </div>
  )
}

/** Show a dismissed case on the public docket, or take it back down. */
export function PublishPanel({
  courtCase,
  busy,
  onPublish,
  onUnpublish,
}: {
  courtCase: CourtCase
  busy: string | null
  onPublish: () => void
  onUnpublish: () => void
}) {
  const [copied, setCopied] = useState(false)
  if (courtCase.published) {
    const path = `/court/docket/${courtCase.published}`
    return (
      <div className="space-y-3 border bg-card p-5">
        <p className="font-heading text-xl">
          This case is on the public docket.
        </p>
        <p className="text-sm text-muted-foreground">
          Anyone with the link can read the record and the verdict. Your name is
          not on it.
        </p>
        <div className="flex flex-wrap gap-3 *:grow in-data-court-stage:*:grow sm:*:grow-0">
          <Button
            variant="outline"
            className="in-data-court-stage:w-full max-sm:w-full"
            asChild
          >
            <Link href={path}>Read it there</Link>
          </Button>
          <Button
            variant="outline"
            className="in-data-court-stage:w-full max-sm:w-full"
            onClick={async () => {
              await navigator.clipboard.writeText(
                `${window.location.origin}${path}`
              )
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            }}
          >
            {copied ? "Link copied" : "Copy the link"}
          </Button>
          <Button
            variant="ghost"
            className="in-data-court-stage:w-full max-sm:w-full"
            disabled={busy !== null}
            onClick={onUnpublish}
          >
            {busy ?? "Take it down"}
          </Button>
        </div>
      </div>
    )
  }
  return (
    <div className="space-y-3 border bg-card p-5">
      <p className="font-heading text-xl">Show this case as proof.</p>
      <p className="text-sm text-muted-foreground">
        Put the record and the verdict on the public docket, so the next person
        with an idea can read how it went. It stays private until you do, and
        you can take it down at any time. The docket shows the idea, the record
        of the trial and the verdict. Your files, and what the clerk read in
        them, are never shown.
      </p>
      <Button
        variant="outline"
        className="in-data-court-stage:w-full max-sm:w-full"
        disabled={busy !== null}
        onClick={onPublish}
      >
        {busy ?? "Publish to the docket"}
      </Button>
    </div>
  )
}
