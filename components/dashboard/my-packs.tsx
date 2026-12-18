import Link from "next/link"
import Wordmark from "@/components/report/wordmark"
import type { Design } from "@/lib/wordmark"

export type BoughtPack = {
  id: string
  name: string
  design: Design
  amount_minor: number
}

/** Every brand pack the account bought, each opening its files. */
export default function MyPacks({ packs }: { packs: BoughtPack[] }) {
  if (!packs.length) return null
  return (
    <section aria-labelledby="my-packs" className="space-y-4">
      <h2 id="my-packs" className="font-heading text-xl font-semibold">
        Your brand packs
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {packs.map((pack) => (
          <li key={pack.id}>
            <Link
              href={`/pack/${pack.id}`}
              className="block border bg-card transition-shadow hover:shadow-lg hover:shadow-primary/15"
            >
              <Wordmark
                name={pack.name}
                design={pack.design}
                aspect={1.6}
                fixed
              />
              <span className="block border-t px-4 py-3 text-sm font-semibold">
                Open the {pack.name} files
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
