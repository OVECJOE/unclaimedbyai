"use client"

// The courtroom: the idea in the dock, the record kept under it, the exhibits
// stamped, and the ruling at the end. The hearing runs in the background at
// the API; the trial itself is turn by turn, and the defendant answers in
// person.
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toastApiError } from "@/lib/api-errors"
import {
  answerCase,
  bringToOrder,
  getCourt,
  type CourtCase,
  type CourtExhibit,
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

function Ruling({
  courtCase,
  onStart,
  busy,
}: {
  courtCase: CourtCase
  onStart: () => void
  busy: string | null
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
            <Link href="/">Now give it a name</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/court/new">Put another idea on trial</Link>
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

export default function Courtroom({ initial }: { initial: CourtCase }) {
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
    if (courtCase.state !== "hearing") return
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
          if (fresh.state !== "hearing") return
        } catch {
          // A missed answer is not a verdict: keep watching.
        }
      }
    }
    void watch()
    return () => {
      cancelled = true
    }
  }, [courtCase.id, courtCase.state])

  const hearing = courtCase.state === "hearing"
  const adjourned = courtCase.state === "adjourned"
  const inSession = !hearing && !adjourned && courtCase.phase !== "deliberation"

  return (
    <section className="px-4 py-10 md:py-14">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3">
          <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
            Case No. {courtCase.id} · Idea Court
            {courtCase.state !== "hearing" ? ` · ${PHASES[courtCase.phase] ?? courtCase.phase}` : ""}
          </p>
          <h1 className="font-heading text-4xl text-balance sm:text-5xl">
            The idea stands accused.
          </h1>
          <p className="border-l-2 border-primary pl-4 font-heading text-xl leading-snug text-muted-foreground">
            {courtCase.brief}
          </p>
        </header>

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
          <div className="flex items-center gap-3 border bg-card p-5">
            <span className="size-2.5 animate-pulse rounded-full bg-primary" />
            <p>Court is in session.</p>
          </div>
        ) : null}

        {adjourned ? (
          <div className="border bg-card p-5">
            <p className="font-heading text-xl">Court adjourned.</p>
            <p className="mt-2 text-muted-foreground">
              The hearing did not finish. The record below says what happened;
              open a new case and the court will try again.
            </p>
            <Button className="mt-4" variant="outline" asChild>
              <Link href="/court/new">Open a new case</Link>
            </Button>
          </div>
        ) : null}

        <Record courtCase={courtCase} />

        {courtCase.question ? (
          <AnswerBox
            question={courtCase.question}
            busy={busy}
            onAnswer={(text) =>
              act("The court is considering your answer.", () =>
                answerCase(courtCase.id, text)
              )
            }
          />
        ) : null}

        {courtCase.phase === "deliberation" ? (
          <div className="border bg-card p-5">
            <p className="font-heading text-xl">
              The record is complete. The jury deliberates.
            </p>
            <p className="mt-2 text-muted-foreground">
              The verdict is the next thing this court says.
            </p>
          </div>
        ) : null}

        {courtCase.exhibits.length > 0 ? (
          <div className="space-y-6">
            <h2 className="font-heading text-2xl">The exhibits</h2>
            {courtCase.exhibits.map((exhibit, index) => (
              <Exhibit
                key={`${exhibit.kind}-${index}`}
                exhibit={exhibit}
                letter={String.fromCharCode(65 + index)}
              />
            ))}
          </div>
        ) : null}

        <Ruling
          courtCase={courtCase}
          busy={busy}
          onStart={() =>
            act("Calling the court to order.", () => bringToOrder(courtCase.id))
          }
        />
      </div>
    </section>
  )
}
