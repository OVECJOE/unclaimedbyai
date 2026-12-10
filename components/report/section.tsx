import { cn } from "@/lib/utils"

/** One tab of the report panel. The tile above it is its visible title.
 *  `flush` lets a list run to the panel's edges. */
export default function ReportSection({
  id,
  title,
  note,
  flush,
  children,
}: {
  id: string
  title: string
  note?: string
  flush?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(!flush && "space-y-4 p-4 sm:p-5")}
    >
      <h2 id={`${id}-title`} className="sr-only">
        {title}
      </h2>
      {children}
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </section>
  )
}
