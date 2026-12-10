export default function Loading() {
  return (
    <div aria-busy="true" className="px-4 pt-4 pb-8 md:pt-8">
      <div className="mx-auto max-w-7xl space-y-4 md:space-y-6">
        <p className="sr-only">Loading the report</p>
        <div className="skeleton skeleton-faint h-5 w-48" />
        <div className="grid gap-4 md:gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="space-y-4 md:space-y-6">
            <div className="skeleton skeleton-faint h-48 border" />
            <div className="skeleton skeleton-faint h-80 border" />
          </div>
          <div className="skeleton skeleton-faint h-60 border lg:order-first lg:h-96" />
        </div>
      </div>
    </div>
  )
}
