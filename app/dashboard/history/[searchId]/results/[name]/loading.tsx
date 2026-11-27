export default function Loading() {
  return (
    <div aria-busy="true" className="px-4 pt-4 pb-8 md:pt-8">
      <div className="mx-auto max-w-7xl space-y-4 md:space-y-6">
        <p className="sr-only">Loading the report</p>
        <div className="skeleton skeleton-faint h-5 w-48" />
        <div className="skeleton skeleton-faint h-48 border" />
        <div className="skeleton skeleton-faint h-28 border" />
        <div className="grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="skeleton skeleton-faint h-80 border" />
          <div className="skeleton skeleton-faint h-60 border" />
        </div>
      </div>
    </div>
  )
}
