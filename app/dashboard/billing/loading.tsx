export default function BillingLoading() {
  return (
    <section className="px-4">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="skeleton h-10 w-40" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="border p-5">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton mt-3 h-10 w-16" />
          </div>
          <div className="border p-5">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton mt-3 h-10 w-16" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton skeleton-faint h-80 border" />
          ))}
        </div>
      </div>
    </section>
  )
}
