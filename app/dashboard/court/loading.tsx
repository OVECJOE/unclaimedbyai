export default function CourtLoading() {
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="space-y-3">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-12 w-64" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-8 w-40" />
          <div className="skeleton skeleton-faint h-16 border" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-8 w-32" />
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton skeleton-faint h-20 border" />
          ))}
        </div>
      </div>
    </section>
  )
}
