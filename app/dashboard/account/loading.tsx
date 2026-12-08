export default function AccountLoading() {
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="space-y-2">
          <div className="skeleton h-10 w-48 md:h-12" />
          <div className="skeleton h-4 w-72" />
        </div>
        <div className="flex gap-2 border-b pb-2">
          <div className="skeleton skeleton-soft h-9 w-24" />
          <div className="skeleton skeleton-soft h-9 w-28" />
        </div>
        <div className="space-y-8">
          <div className="skeleton h-16 w-16 rounded-full" />
          <div className="max-w-prose space-y-4">
            <div className="space-y-2">
              <div className="skeleton h-4 w-16" />
              <div className="skeleton skeleton-soft h-9 w-full" />
            </div>
            <div className="space-y-2">
              <div className="skeleton h-4 w-16" />
              <div className="skeleton skeleton-soft h-9 w-full" />
            </div>
            <div className="skeleton skeleton-soft h-9 w-32" />
          </div>
        </div>
      </div>
    </section>
  )
}
