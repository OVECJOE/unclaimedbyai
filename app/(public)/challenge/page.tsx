import type { Metadata } from "next"
import Link from "next/link"
import {
  CheckmarkCircle02Icon,
  Mail01Icon,
  NewTwitterIcon,
  TextFontIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { SectionHeader } from "@/components/public/section-header"
import GsapReveal from "@/components/about/gsap-reveal"
import ChallengeForm from "@/components/challenge/challenge-form"
import LetterField from "@/components/fields/letter-field"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import { Button } from "@/components/ui/button"
import {
  CHALLENGE_CLOSES_LABEL,
  CHALLENGE_PRIZE,
  challengeIsOpen,
} from "@/lib/challenge-config"
import { pageMetadata } from "@/lib/site"

export const revalidate = 300

export const metadata: Metadata = pageMetadata({
  title: "The 4-Letter Challenge: win ₦10,000",
  description: `Find a four-letter name whose .com and X handle are both free, and enter to win ${CHALLENGE_PRIZE}. Closes ${CHALLENGE_CLOSES_LABEL}.`,
  path: "/challenge",
})

const RULES = [
  {
    icon: TextFontIcon,
    title: "Exactly four letters",
    body: "Letters only, A to Z. No spaces, numbers or hyphens. Real words and invented ones both count.",
  },
  {
    icon: Mail01Icon,
    title: "A free .com",
    body: "The name's .com address must not be registered when you check it. Our report reads the registry live.",
  },
  {
    icon: NewTwitterIcon,
    title: "A free X handle",
    body: "The handle on X must be unclaimed too. The same report checks it for you.",
  },
] as const

const STEPS = [
  "Check your name on unclaimedbyai.com. The first check on every name is free, and you don't need an account.",
  "Open the report page for that name and copy its address.",
  "Fill in the form: your email, your X handle and that link.",
  `After ${CHALLENGE_CLOSES_LABEL} we draw one winner at random from every valid entry.`,
] as const

const ANSWERS = [
  {
    question: "How does the draw work?",
    answer: `Every entry whose report shows a free .com and a free X handle goes into one pool. After ${CHALLENGE_CLOSES_LABEL} we pick one entry from it at random. The prize is ${CHALLENGE_PRIZE}.`,
  },
  {
    question: "Can I enter more than once?",
    answer: "No. Each email gets one entry, so choose the name you like best.",
  },
  {
    question: "What if my report can't be read?",
    answer:
      "Your entry is still saved, and we look at the report by hand. If the report shows the .com or the X handle as taken, the form tells you straight away.",
  },
  {
    question: "How will I know if I win?",
    answer:
      "We email the winner at the address on the entry. That is the only thing we use it for.",
  },
] as const

export default function ChallengePage() {
  const open = challengeIsOpen()
  return (
    <>
      <section className="relative isolate overflow-hidden border-b px-4 pt-16 pb-14 md:pt-24">
        <LetterField quiet />
        <SectionHeader
          as="h1"
          className="mx-auto max-w-7xl"
          eyebrow="The 4-Letter Challenge"
          title="Find four letters."
          accent={`Win ${CHALLENGE_PRIZE}.`}
          lede={`Find a name with exactly four letters whose .com and X handle are both free. Enter it below. We draw one winner at random from every valid entry. ${open ? `Closes ${CHALLENGE_CLOSES_LABEL}.` : "The challenge has closed."}`}
        >
          {open ? (
            <div
              data-field-avoid
              className="flex flex-wrap gap-3 pt-2 sm:justify-center"
            >
              <FocusPrompterButton>Check a name</FocusPrompterButton>
              <Button asChild variant="outline" size="lg">
                <a href="#enter">Enter the challenge</a>
              </Button>
            </div>
          ) : null}
        </SectionHeader>
      </section>

      <section className="border-b px-4 py-20 md:py-24">
        <GsapReveal
          className="mx-auto grid max-w-7xl gap-px overflow-hidden border border-border bg-border md:grid-cols-3"
          stagger={0.08}
        >
          {RULES.map((rule) => (
            <article
              key={rule.title}
              data-reveal
              className="space-y-3 bg-background p-5 md:p-8"
            >
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center border border-primary/30 bg-primary/5 text-primary">
                  <HugeiconsIcon icon={rule.icon} className="size-4" />
                </span>
                <h2 className="font-heading text-2xl md:text-3xl">
                  {rule.title}
                </h2>
              </div>
              <p className="text-sm leading-6 text-muted-foreground md:text-base">
                {rule.body}
              </p>
            </article>
          ))}
        </GsapReveal>
      </section>

      <section id="enter" className="scroll-mt-20 border-b px-4 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:gap-20">
          <GsapReveal className="space-y-6">
            <SectionHeader
              align="start"
              eyebrow="How to enter"
              title="Four steps,"
              accent="one minute."
            />
            <ol className="space-y-5 pt-2">
              {STEPS.map((step, index) => (
                <li key={step} className="flex items-start gap-4">
                  <span className="w-8 shrink-0 font-heading text-4xl leading-none text-primary">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </GsapReveal>
          <GsapReveal y={32}>
            {open ? (
              <ChallengeForm />
            ) : (
              <div className="space-y-3 border bg-card p-5 md:p-8">
                <h2 className="font-heading text-3xl">
                  The challenge has closed.
                </h2>
                <p className="text-muted-foreground">
                  Entries closed at the end of {CHALLENGE_CLOSES_LABEL}. We are
                  drawing the winner and will email them. Thank you for playing.
                </p>
              </div>
            )}
          </GsapReveal>
        </div>
      </section>

      <section className="border-b bg-sidebar px-4 py-20 md:py-28">
        <GsapReveal className="mx-auto max-w-7xl space-y-12">
          <SectionHeader
            eyebrow="Fine print"
            title="Questions,"
            accent="answered."
          />
          <div className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
            {ANSWERS.map((item) => (
              <article
                key={item.question}
                data-reveal
                className="space-y-2 bg-background p-5 md:p-8"
              >
                <div className="flex items-center gap-2">
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    className="size-4 text-primary"
                  />
                  <h3 className="font-heading text-xl md:text-2xl">
                    {item.question}
                  </h3>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </GsapReveal>
      </section>

      <section className="space-y-6 px-4 py-20 sm:text-center md:py-28">
        <SectionHeader
          eyebrow="Need a hand?"
          title="Stuck on a"
          accent="name?"
          lede="Describe your idea and we'll suggest names. Check any four-letter one against both rules."
        />
        <p className="text-sm text-muted-foreground">
          Questions about the challenge?{" "}
          <Link href="/contact" className="text-primary hover:underline">
            Write to us
          </Link>
          .
        </p>
      </section>
    </>
  )
}
