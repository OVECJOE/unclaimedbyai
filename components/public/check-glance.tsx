import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/ui/table"
import type { GlanceRow } from "@/lib/name-facts"
import { cn } from "@/lib/utils"

const TONE = {
  good: "text-green-700 dark:text-green-400",
  bad: "text-destructive",
  neutral: "text-foreground",
} as const

/** The whole result in a few rows. */
export default function CheckGlance({
  name,
  rows,
}: {
  name: string
  rows: GlanceRow[]
}) {
  return (
    <section aria-labelledby="glance-title" className="px-4 py-8 md:py-10">
      <div className="mx-auto max-w-7xl space-y-3">
        <h2 id="glance-title" className="font-heading text-2xl md:text-3xl">
          {name} at a glance
        </h2>
        <div className="border bg-card">
          <Table>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label}>
                  <TableHead scope="row" className="h-auto py-3 font-normal">
                    {row.label}
                  </TableHead>
                  <TableCell
                    className={cn(
                      "py-3 text-right font-medium",
                      TONE[row.state]
                    )}
                  >
                    {row.value}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  )
}
