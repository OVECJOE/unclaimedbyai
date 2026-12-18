import Link from "next/link"
import { FaqItem, FaqList } from "@/components/ui/faq-list"
import { SectionHeader } from "@/components/public/section-header"
import CompareTable from "@/components/public/compare-table"
import { FAQS } from "@/app/(public)/product/constants"
import { FREE_LOGOS, SIGNUP_CREDITS } from "@/lib/site"

/** Six one-line answers. The page and its FAQ schema read the same list. */
export const LANDING_FAQS = [
  {
    id: "checks",
    question: "What does it check?",
    answer:
      "The .com and other domains, usernames, app stores, and what chatbots say about the name.",
  },
  {
    id: "free",
    question: "Is it free?",
    answer: `Yes to start: ${SIGNUP_CREDITS} credits when you sign up, and the first check on every name is free.`,
  },
  {
    id: "logo",
    question: "Do I get a logo?",
    answer: `Yes. The best names for an idea come with one, and any other name gets its own when you check it. A free account draws ${FREE_LOGOS} more a month.`,
  },
  {
    id: "time",
    question: "How long does it take?",
    answer: "A check takes seconds. Names for an idea take one to two minutes.",
  },
  {
    id: "trademark",
    question: "Does it replace a trademark search?",
    answer: "No. Search your trademark office before you commit to a name.",
  },
  {
    id: "domain",
    question: "Can I buy the domain here?",
    answer:
      "No. We link you to a registrar, and you register it in your own name.",
  },
]

/** The six questions that stand between a visitor and their first check. */
export default function FaqTeaser() {
  return (
    <section id="faq" className="scroll-mt-20 border-b px-4 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHeader
            align="start"
            title="Quick answers"
            lede="What people ask first, in a line each."
          />
          <Link
            href="/product#faq"
            className="inline-flex text-sm text-primary underline underline-offset-4"
          >
            All {FAQS.length} questions
          </Link>
        </div>
        <FaqList className="border-t">
          {LANDING_FAQS.map((faq, index) => (
            <FaqItem key={faq.id} question={faq.question} open={index === 0}>
              {faq.answer}
            </FaqItem>
          ))}
          <FaqItem question="How is this different from a name generator or a domain search?">
            <div className="space-y-4">
              <p>
                Each of them covers a piece. Here is what they leave out, next
                to a single check.
              </p>
              <CompareTable />
            </div>
          </FaqItem>
        </FaqList>
      </div>
    </section>
  )
}
