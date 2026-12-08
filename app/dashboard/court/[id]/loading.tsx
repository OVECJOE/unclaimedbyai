export default function CaseLoading() {
  return (
    <section className="px-4 py-8 md:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="skeleton h-4 w-56" />
        <div className="skeleton h-12 w-72" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <div className="skeleton skeleton-faint h-80 border" />
          <div className="skeleton skeleton-faint h-40 border" />
        </div>
      </div>
    </section>
  )
}
