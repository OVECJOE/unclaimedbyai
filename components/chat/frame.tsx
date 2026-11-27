/** The plain results page sits in a padded column; the chat page runs to
 *  the edges and lays out its own. */
export default function SearchFrame({
  chat = false,
  children,
}: {
  chat?: boolean
  children: React.ReactNode
}) {
  if (chat) return <>{children}</>
  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  )
}
