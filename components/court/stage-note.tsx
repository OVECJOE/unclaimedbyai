// What the court found out about the case before it charged anything: the
// stage it judged the case to be at and why, what it saw already exists, and
// what it could not check. Shown wherever the clerk's finds are shown.
import type { CourtStage } from "@/lib/court"

const EYEBROW =
  "text-[0.6875rem] font-semibold tracking-widest text-primary uppercase"

const GOALS: Record<string, string> = {
  nonprofit: "A non-profit",
  hobby: "A hobby project",
  internal: "An internal tool",
  art: "A work of art",
}

function Part({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className="space-y-1">
      <p className={EYEBROW}>{title}</p>
      <ul className="space-y-1 text-sm">
        {items.map((one) => (
          <li key={one}>{one}</li>
        ))}
      </ul>
    </div>
  )
}

export function StageBody({ stage }: { stage: CourtStage }) {
  return (
    <div className="space-y-3 p-4 sm:px-5">
      <div className="space-y-1">
        <p className="font-heading text-xl leading-snug">{stage.label}</p>
        <p className="text-muted-foreground">{stage.why}</p>
      </div>
      {GOALS[stage.goal] ? (
        <p className="text-sm">
          {GOALS[stage.goal]}
          {stage.success
            ? `, so it is judged on its own aim: ${stage.success}`
            : ", so it is judged on its own aim, not on revenue."}
        </p>
      ) : null}
      <Part
        title="Already exists, so it is not charged"
        items={stage.exists ?? []}
      />
      <Part title="What the court checked" items={stage.checked ?? []} />
      <Part
        title="What the court could not check"
        items={stage.unchecked ?? []}
      />
      {(stage.sensitive ?? []).length > 0 ? (
        <p className="text-sm">
          This touches {stage.sensitive.join(", ")}. The court gives an opinion
          on the idea, never professional advice. Ask a qualified professional
          before you act.
        </p>
      ) : null}
    </div>
  )
}

type Page = {
  url: string
  ok: boolean
  title?: string
  excerpt?: string
  note?: string
}

export function PagesBody({ payload }: { payload: Record<string, unknown> }) {
  const pages = Array.isArray(payload.pages) ? (payload.pages as Page[]) : []
  return (
    <ul className="divide-y">
      {pages.map((page) => (
        <li key={page.url} className="space-y-1 p-4 sm:px-5">
          <p className="font-mono text-sm font-semibold break-all">
            {page.url}
          </p>
          {page.ok ? (
            <p className="line-clamp-4 text-sm text-muted-foreground">
              {page.title ? `${page.title}. ` : ""}
              {page.excerpt}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              The court could not read this: {page.note}.
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
