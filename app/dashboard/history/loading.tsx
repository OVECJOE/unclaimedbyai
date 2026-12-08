import { ListSkeleton } from "@/components/skeletons/shared"

export default function HistoryLoading() {
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="space-y-2">
          <div className="skeleton h-10 w-40 md:h-12" />
          <div className="skeleton h-4 w-64" />
        </div>
        <div className="skeleton skeleton-soft h-9 w-full max-w-md" />
        <ListSkeleton rows={6} />
      </div>
    </section>
  )
}
