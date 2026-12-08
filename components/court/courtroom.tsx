"use client"

// The courtroom: the idea in the dock, the record kept under it, the exhibits
// stamped, and the ruling at the end. The hearing runs in the background at
// the API; the trial itself is turn by turn, and the defendant answers in
// person.
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toastApiError } from "@/lib/api-errors"
import {
  adjournCourt,
  answerCase,
  askForVerdict,
  bringToOrder,
  getCourt,
  publishCase,
  resumeCourt,
  serveEvidence,
  sitAsJuror,
  type CourtCase,
  type CourtExhibit,
  type CourtOrder,
  type CourtVerdict,
} from "@/lib/court"

const ROLES: Record<string, { label: string; tone: string }> = {
  bailiff: { label: "Bailiff", tone: "text-primary" },
  stenographer: { label: "Stenographer", tone: "text-muted-foreground" },
  grand_jury: { label: "The grand jury", tone: "text-foreground" },
  judge: { label: "The judge", tone: "text-foreground" },
  prosecutor: { label: "The prosecutor", tone: "text-primary" },
  defendant: { label: "The defendant", tone: "text-foreground" },
  jury: { label: "The jury", tone: "text-muted-foreground" },
}

const PHASES: Record<string, string> = {
  hearing: "The hearing",
  charges: "The charges",
  prosecution: "Cross-examination",
  defense: "The defense",
  closing: "Closing",
  deliberation: "Deliberation",
  verdict: "The verdict",
}

const EXHIBITS: Record<string, string> = {
  competitors: "Who already builds it",
  ai_knowledge: "What AI already knows",
  complaints: "What buyers complain about",
  money: "Money on the table",
}

const COUNT_TITLES: Record<number, string> = {
  1: "Already built",
  2: "No proven demand",
  3: "No money on the table",
}

function Stamp({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block -rotate-3 border-2 border-primary px-2.5 py-1 text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
      {children}
    </span>
  )
}

function names(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((one): one is string => typeof one === "string")
    : []
}

function Exhibit({ exhibit, letter }: { exhibit: CourtExhibit; letter: string }) {
  const payload = exhibit.payload
  const models = Array.isArray(payload.models)
    ? (payload.models as { model: string; tools: string[] }[])
    : []
  return (
    <div className="relative border bg-card p-5 pt-8">
      <span className="absolute -top-3 right-4">
        <Stamp>Exhibit {letter}</Stamp>
      </span>
      <p className="font-heading text-xl">{EXHIBITS[exhibit.kind] ?? exhibit.kind}</p>
      {exhibit.kind === "competitors" ? (
        <div className="mt-3 space-y-3">
          <ul className="flex flex-wrap gap-2">
            {names(payload.names).map((name) => (
              <li key={name} className="border px-2.5 py-1 text-sm">
                {name}
              </li>
            ))}
            {names(payload.names).length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Nothing. The search found no product in this market.
              </li>
            ) : null}
          </ul>
          {names(payload.customer_words).length > 0 ? (
            <p className="text-sm text-muted-foreground">
              Words these customers use: {names(payload.customer_words).join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}
      {exhibit.kind === "ai_knowledge" ? (
        <div className="mt-3 space-y-2">
          {models.map((one) => (
            <p key={one.model} className="text-sm">
              <span className="font-semibold">{one.model.split("/").pop()}</span>{" "}
              <span className="text-muted-foreground">
                {one.tools.length > 0
                  ? `already knows: ${one.tools.join(", ")}`
                  : "knows nothing of this market"}
              </span>
            </p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function Record({ courtCase }: { courtCase: CourtCase }) {
  return (
    <div className="border bg-card p-5 sm:p-6">
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        The record
      </p>
      <ul className="mt-4 space-y-4">
        {courtCase.events.map((event, index) => {
          const role = ROLES[event.role] ?? {
            label: event.role,
            tone: "text-foreground",
          }
          return (
            <li key={index} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <p
                className={`text-[0.6875rem] font-semibold tracking-widest uppercase ${role.tone}`}
              >
                {role.label}
              </p>
              <p
                className={
                  event.role === "judge"
                    ? "font-heading text-xl leading-snug"
                    : event.role === "stenographer"
                      ? "text-sm text-muted-foreground"
                      : ""
                }
              >
                {event.text}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function PublishRow({
  courtCase,
  busy,
  onPublish,
}: {
  courtCase: CourtCase
  busy: string | null
  onPublish: () => void
}) {
  if (courtCase.published) {
    return (
      <p className="text-sm text-muted-foreground">
        This case is on the public docket:{" "}
        <Link href={`/court/docket/${courtCase.published}`} className="underline underline-offset-4">
          read it there
        </Link>
        .
      </p>
    )
  }
  return (
    <div className="border bg-card p-5">
      <p className="font-heading text-xl">A dismissed case can be shown.</p>
      <p className="mt-2 text-muted-foreground">
        Put this one on the public docket, record and verdict, and it reads as
        proof for the next person with an idea. It stays private until you do.
      </p>
      <Button variant="outline" className="mt-4" onClick={onPublish} disabled={busy !== null}>
        {busy ? "Publishing" : "Publish this case to the docket"}
      </Button>
    </div>
  )
}

function Ruling({
  courtCase,
  onStart,
  busy,
  nextCase,
}: {
  courtCase: CourtCase
  onStart: () => void
  busy: string | null
  nextCase: string
}) {
  const ruling = courtCase.ruling
  if (!ruling) return null
  if (!ruling.indict) {
    return (
      <div className="border-2 border-primary bg-card p-6 sm:p-8">
        <Stamp>No case to answer</Stamp>
        <h2 className="mt-4 font-heading text-4xl text-balance sm:text-5xl">
          Case dismissed.
        </h2>
        {ruling.note ? (
          <p className="mt-3 font-heading text-xl">{ruling.note}</p>
        ) : null}
        <p className="mt-3 text-muted-foreground">
          The market has no name for this idea and nothing built to copy. The
          idea walks free.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href={handoff(courtCase.brief)}>Now give it a name</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href={nextCase}>Put another idea on trial</Link>
          </Button>
        </div>
      </div>
    )
  }
  return (
    <div className="border-2 border-primary bg-card p-6 sm:p-8">
      <Stamp>Indicted</Stamp>
      <h2 className="mt-4 font-heading text-4xl text-balance sm:text-5xl">
        The grand jury finds a case to answer.
      </h2>
      {ruling.note ? (
        <p className="mt-3 font-heading text-xl">{ruling.note}</p>
      ) : null}
      <ol className="mt-6 space-y-5">
        {ruling.counts.map((count) => (
          <li key={count.count} className="border-l-2 border-primary pl-4">
            <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
              Count {count.count} · {COUNT_TITLES[count.count] ?? "The charge"}
            </p>
            <p className="mt-1 font-heading text-xl leading-snug">{count.charge}</p>
            {count.evidence.length > 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Evidence: {count.evidence.join("; ")}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="mt-6 text-muted-foreground">
        The trial is the next sitting of this court. This case keeps its
        number and its record until then.
      </p>
      {courtCase.phase === "hearing" ? (
        <Button size="lg" className="mt-4" onClick={onStart} disabled={busy !== null}>
          {busy ?? "Call the court to order"}
        </Button>
      ) : null}
    </div>
  )
}

function AnswerBox({
  question,
  onAnswer,
  busy,
}: {
  question: string
  onAnswer: (text: string) => void
  busy: string | null
}) {
  const [text, setText] = useState("")
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onAnswer(text)
        setText("")
      }}
      className="space-y-3 border-2 border-primary bg-card p-5 sm:p-6"
    >
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        The defendant answers
      </p>
      <p className="font-heading text-xl leading-snug">{question}</p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={2000}
        required
        placeholder="Answer the question the record has heard."
      />
      <Button type="submit" size="lg" disabled={busy !== null || text.trim().length === 0}>
        {busy ? "Answering" : "Answer the court"}
      </Button>
      {busy ? <p className="text-sm text-muted-foreground">{busy}</p> : null}
    </form>
  )
}

function EvidenceBox({
  order,
  busy,
  onServe,
}: {
  order: CourtOrder
  busy: string | null
  onServe: (text: string) => void
}) {
  const [text, setText] = useState("")
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onServe(text)
        setText("")
      }}
      className="space-y-3 border-2 border-primary bg-card p-5 sm:p-6"
    >
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        The judge&apos;s order
      </p>
      <p className="font-heading text-xl leading-snug">{order.ask}</p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={2000}
        required
        placeholder="Bring what was ordered, with real numbers and names."
      />
      <Button type="submit" size="lg" disabled={busy !== null || text.trim().length === 0}>
        {busy ? "Bringing it in" : "Bring the evidence"}
      </Button>
    </form>
  )
}

const handoff = (brief: string) => `/?mode=idea&brief=${encodeURIComponent(brief)}`

const VERDICT_WORDS: Record<string, string> = {
  guilty: "Guilty as charged",
  not_proven: "Not proven",
  dismissed: "Case dismissed",
}

function splitLine(split: Record<string, Record<string, number>>, count: number) {
  const tally = split?.[String(count)]
  if (!tally) return null
  return `The jury: ${tally.guilty ?? 0} guilty, ${tally.not_proven ?? 0} not proven, ${tally.dismissed ?? 0} dismissed.`
}

function Verdict({
  verdict,
  brief,
  nextCase,
}: {
  verdict: CourtVerdict
  brief: string
  nextCase: string
}) {
  return (
    <div className="border-2 border-primary bg-card p-6 sm:p-8">
      <Stamp>The verdict</Stamp>
      <h2 className="mt-4 font-heading text-4xl text-balance sm:text-5xl">
        {VERDICT_WORDS[verdict.overall] ?? verdict.overall}
      </h2>
      {verdict.note ? <p className="mt-3 font-heading text-xl">{verdict.note}</p> : null}
      <ol className="mt-6 space-y-5">
        {verdict.counts.map((count) => (
          <li key={count.count} className="border-l-2 border-primary pl-4">
            <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
              Count {count.count} · {COUNT_TITLES[count.count] ?? "The charge"} ·{" "}
              {VERDICT_WORDS[count.verdict] ?? count.verdict}
            </p>
            {count.why ? <p className="mt-1">{count.why}</p> : null}
            <p className="mt-1 text-sm text-muted-foreground">
              {splitLine(verdict.split, count.count)}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        The sentence
      </p>
      <ul className="mt-2 space-y-2">
        {verdict.sentence.map((line) => (
          <li key={line} className="border-l-2 border-primary pl-4">
            {line}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" asChild>
          <Link href={handoff(brief)}>Now give it a name</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href={nextCase}>Put another idea on trial</Link>
        </Button>
      </div>
    </div>
  )
}

const CHOICES = ["guilty", "not_proven", "dismissed"]

function JuryForm({
  busy,
  onSit,
}: {
  busy: string | null
  onSit: (juror: { name: string; statement: string; votes: Record<string, string> }) => void
}) {
  const [name, setName] = useState("")
  const [statement, setStatement] = useState("")
  const [votes, setVotes] = useState<Record<string, string>>({
    "1": "not_proven",
    "2": "not_proven",
    "3": "not_proven",
  })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSit({ name: name.trim(), statement: statement.trim(), votes })
        setStatement("")
      }}
      className="space-y-3 border bg-card p-5 sm:p-6"
    >
      <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
        Sit on the jury
      </p>
      <p className="text-sm text-muted-foreground">
        Speak before the jury retires. Your vote goes to the judge beside the
        rest of the jury&apos;s.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="juror-name" className="mb-1 block text-sm font-medium">
            Your name (optional)
          </label>
          <Input
            id="juror-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(["1", "2", "3"] as const).map((count) => (
            <div key={count}>
              <label htmlFor={`vote-${count}`} className="mb-1 block text-sm font-medium">
                Count {count}
              </label>
              <select
                id={`vote-${count}`}
                value={votes[count]}
                onChange={(e) => setVotes({ ...votes, [count]: e.target.value })}
                className="h-9 w-full border bg-background px-2 text-sm"
              >
                {CHOICES.map((choice) => (
                  <option key={choice} value={choice}>
                    {VERDICT_WORDS[choice]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="juror-statement" className="mb-1 block text-sm font-medium">
          What you say to the court
        </label>
        <Textarea
          id="juror-statement"
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          rows={3}
          maxLength={600}
          required
          placeholder="What the record shows you, from where you sit."
        />
      </div>
      <Button type="submit" size="lg" disabled={busy !== null || statement.trim().length === 0}>
        {busy ? "Taking your seat" : "Take your seat"}
      </Button>
    </form>
  )
}

const VIEWS = [
  { value: "record", label: "The record" },
  { value: "exhibits", label: "The exhibits" },
  { value: "jury", label: "The jury" },
  { value: "verdict", label: "The verdict" },
]

/** The part in the address, or the part the case has reached. */
function viewOf(courtCase: CourtCase, asked: string | undefined): string {
  if (asked && VIEWS.some((one) => one.value === asked)) return asked
  if (courtCase.state === "closed") return "verdict"
  if (courtCase.phase === "deliberation") return "jury"
  return "record"
}

function JuryBox({
  courtCase,
  busy,
  basePath,
  onSit,
  onDeliberate,
}: {
  courtCase: CourtCase
  busy: string | null
  basePath: string
  onSit: (juror: { name: string; statement: string; votes: Record<string, string> }) => void
  onDeliberate: () => void
}) {
  const verdict = courtCase.ruling?.verdict
  if (courtCase.deliberating) {
    return (
      <div className="flex items-center gap-3 border bg-card p-5">
        <span className="size-2.5 animate-pulse rounded-full bg-primary" />
        <p>The jury is out. The judge waits for the split.</p>
      </div>
    )
  }
  if (verdict) {
    return (
      <div className="border bg-card p-5">
        <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
          The jury&apos;s split
        </p>
        <ul className="mt-3 space-y-2">
          {verdict.counts.map((count) => (
            <li key={count.count} className="flex items-baseline justify-between gap-3">
              <span className="text-muted-foreground">
                Count {count.count} · {COUNT_TITLES[count.count] ?? "The charge"}
              </span>
              <span className="text-sm">{splitLine(verdict.split, count.count)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          The judge has pronounced. Read it in{" "}
          <Link href={`${basePath}?view=verdict`} className="underline underline-offset-4">
            the verdict
          </Link>
          .
        </p>
      </div>
    )
  }
  return (
    <>
      <JuryForm busy={busy} onSit={onSit} />
      <div className="border-2 border-primary bg-card p-5 sm:p-6">
        <p className="font-heading text-xl">The jury has heard the record.</p>
        <p className="mt-2 text-muted-foreground">
          Send them out. When they return, the judge weighs their split and
          pronounces.
        </p>
        <Button size="lg" className="mt-4" disabled={busy !== null} onClick={onDeliberate}>
          {busy ?? "Send the jury out"}
        </Button>
      </div>
    </>
  )
}

export default function Courtroom({
  initial,
  nextCase = "/dashboard/court/new",
  basePath = "",
  view: asked,
  crumbs,
}: {
  initial: CourtCase
  nextCase?: string
  basePath?: string
  view?: string
  /** The dashboard's breadcrumb, when the court sits inside it. */
  crumbs?: React.ReactNode
}) {
  const [courtCase, setCourtCase] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)

  async function act(label: string, run: () => Promise<CourtCase>) {
    setBusy(label)
    try {
      setCourtCase(await run())
    } catch (error) {
      toastApiError(error, "The court could not continue. Try again.")
    } finally {
      setBusy(null)
    }
  }

  useEffect(() => {
    if (courtCase.state !== "hearing" && !courtCase.deliberating) return
    let cancelled = false
    let attempts = 0
    const watch = async () => {
      while (!cancelled && attempts < 120) {
        attempts += 1
        await new Promise((resolve) => setTimeout(resolve, 2000))
        if (cancelled) return
        try {
          const fresh = await getCourt(courtCase.id)
          if (cancelled) return
          setCourtCase(fresh)
          if (fresh.state !== "hearing" && !fresh.deliberating) return
        } catch {
          // A missed answer is not a verdict: keep watching.
        }
      }
    }
    void watch()
    return () => {
      cancelled = true
    }
  }, [courtCase.id, courtCase.state, courtCase.deliberating])

  const hearing = courtCase.state === "hearing"
  const adjourned = courtCase.state === "adjourned"
  const inSession = !hearing && !adjourned && courtCase.phase !== "deliberation"
  const view = viewOf(courtCase, asked)
  const openOrder = (courtCase.orders ?? []).find((order) => order.state === "open")
  const dismissed =
    !!courtCase.ruling &&
    (!courtCase.ruling.indict || courtCase.ruling.verdict?.overall === "dismissed")
  const hrefFor = (part: string) => (basePath ? `${basePath}?view=${part}` : `?view=${part}`)

  return (
    <section className="px-4 py-10 md:py-14">
      <div className="mx-auto max-w-3xl space-y-8">
        {crumbs}
        <header className="space-y-3">
          <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
            Case No. {courtCase.id} · Idea Court · {courtCase.judge_name}
            {courtCase.state !== "hearing" && courtCase.phase !== "hearing"
              ? ` · ${PHASES[courtCase.phase] ?? courtCase.phase}`
              : ""}
          </p>
          <h1 className="font-heading text-4xl text-balance sm:text-5xl">
            The idea stands accused.
          </h1>
          <p className="border-l-2 border-primary pl-4 font-heading text-xl leading-snug text-muted-foreground">
            {courtCase.brief}
          </p>
        </header>

        <nav aria-label="Parts of the case" className="flex flex-wrap gap-2">
          {VIEWS.map((one) => (
            <Link
              key={one.value}
              href={hrefFor(one.value)}
              aria-current={view === one.value ? "page" : undefined}
              className={`border px-3 py-1.5 text-sm ${
                view === one.value ? "border-primary bg-primary/5 font-semibold" : ""
              }`}
            >
              {one.label}
            </Link>
          ))}
        </nav>

        {view === "record" ? (
          <>
            {hearing ? (
              <div className="flex items-center gap-3 border bg-card p-5">
                <span className="size-2.5 animate-pulse rounded-full bg-primary" />
                <p>
                  Court is in session. The clerk is gathering evidence and the
                  grand jury is waiting on it.
                </p>
              </div>
            ) : null}

            {inSession && !busy ? (
              <div className="flex items-center justify-between gap-3 border bg-card p-5">
                <span className="flex items-center gap-3">
                  <span className="size-2.5 animate-pulse rounded-full bg-primary" />
                  <p>Court is in session.</p>
                </span>
                <Button
                  variant="outline"
                  onClick={() => act("Adjourning the court.", () => adjournCourt(courtCase.id))}
                >
                  Adjourn the court
                </Button>
              </div>
            ) : null}

            {adjourned ? (
              openOrder ? (
                <EvidenceBox
                  order={openOrder}
                  busy={busy}
                  onServe={(text) =>
                    act("Bringing the evidence in.", () => serveEvidence(courtCase.id, openOrder.id, text))
                  }
                />
              ) : (
                <div className="border bg-card p-5">
                  <p className="font-heading text-xl">Court adjourned.</p>
                  <p className="mt-2 text-muted-foreground">
                    {courtCase.phase === "hearing"
                      ? "The hearing did not finish. The record below says what happened; the court can take it up again."
                      : "The case keeps its number and its place. Bring the court back when you are ready."}
                  </p>
                  <Button
                    size="lg"
                    className="mt-4"
                    disabled={busy !== null}
                    onClick={() => act("Calling the court back.", () => resumeCourt(courtCase.id))}
                  >
                    {busy ?? "Bring the court back into session"}
                  </Button>
                </div>
              )
            ) : null}

            <Record courtCase={courtCase} />

            {courtCase.question && courtCase.state === "trial" ? (
              <AnswerBox
                question={courtCase.question}
                busy={busy}
                onAnswer={(text) =>
                  act("The court is considering your answer.", () => answerCase(courtCase.id, text))
                }
              />
            ) : null}
          </>
        ) : null}

        {view === "exhibits" ? (
          courtCase.exhibits.length > 0 ? (
            <div className="space-y-6">
              {courtCase.exhibits.map((exhibit, index) => (
                <Exhibit
                  key={`${exhibit.kind}-${index}`}
                  exhibit={exhibit}
                  letter={String.fromCharCode(65 + index)}
                />
              ))}
            </div>
          ) : (
            <div className="border bg-card p-5">
              <p>The clerk has filed no exhibits yet.</p>
            </div>
          )
        ) : null}

        {view === "jury" ? (
          <JuryBox
            courtCase={courtCase}
            busy={busy}
            basePath={basePath}
            onSit={(juror) => act("Taking your seat.", () => sitAsJuror(courtCase.id, juror))}
            onDeliberate={() => act("The jury retires.", () => askForVerdict(courtCase.id))}
          />
        ) : null}

        {view === "verdict" ? (
          <>
            {courtCase.ruling?.verdict ? (
              <Verdict verdict={courtCase.ruling.verdict} brief={courtCase.brief} nextCase={nextCase} />
            ) : (
              <Ruling
                courtCase={courtCase}
                nextCase={nextCase}
                busy={busy}
                onStart={() => act("Calling the court to order.", () => bringToOrder(courtCase.id))}
              />
            )}
            {dismissed ? (
              <PublishRow
                courtCase={courtCase}
                busy={busy}
                onPublish={() => act("Publishing the case.", () => publishCase(courtCase.id))}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  )
}
