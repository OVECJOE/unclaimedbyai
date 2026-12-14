/** Questions and answers about this name, as plain text on the page. The
 *  same text goes into the page's structured data. */
export default function CheckFaq({
  name,
  items,
}: {
  name: string
  items: { q: string; a: string }[]
}) {
  return (
    <section aria-labelledby="faq-title" className="px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-5">
        <h2 id="faq-title" className="font-heading text-2xl md:text-3xl">
          Questions about {name}
        </h2>
        <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.q} className="space-y-1.5">
              <h3 className="font-semibold">{item.q}</h3>
              <p className="text-muted-foreground">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
