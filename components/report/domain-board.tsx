import DomainChip from "@/components/domain-chip"
import type { AffiliatePlacement } from "@/lib/affiliate"
import type { ReportView } from "@/lib/report-view"

export function Domains({
  items,
  placement = "report-domains",
  size = "md",
}: {
  items: ReportView["domains"]
  placement?: AffiliatePlacement
  size?: "sm" | "md"
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item.domain} className="max-w-full break-all">
          <DomainChip
            name={item.domain.slice(0, item.domain.lastIndexOf("."))}
            tld={item.tld}
            status={item.status}
            placement={placement}
            size={size}
          />
        </li>
      ))}
    </ul>
  )
}

/** Domains grouped by what can be done with them, free ones first. */
export default function DomainBoard({ view }: { view: ReportView }) {
  const groups = [
    { title: "Free to register", items: view.free, size: "md" as const },
    { title: "Already registered", items: view.taken, size: "sm" as const },
    { title: "Could not confirm", items: view.unsure, size: "sm" as const },
  ].filter((group) => group.items.length)

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.title} className="space-y-2">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {group.title} · {group.items.length}
          </h3>
          <Domains items={group.items} size={group.size} />
        </div>
      ))}
    </div>
  )
}
