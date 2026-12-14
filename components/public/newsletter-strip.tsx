import NewsletterForm from "@/components/public/newsletter-form"

/** A slim band under a result: what the email is, and the one field. */
export default function NewsletterStrip({ source }: { source: string }) {
  return (
    <section className="border-t px-4 py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <p className="font-heading text-3xl leading-tight">
          One short email a week about naming.
        </p>
        <NewsletterForm source={source} />
      </div>
    </section>
  )
}
