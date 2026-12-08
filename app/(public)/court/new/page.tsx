import type { Metadata } from "next"
import OpenCourt from "@/components/court/open-court"
import YourCases from "@/components/court/your-cases"

export const metadata: Metadata = {
  title: "Put your idea on trial",
  description:
    "Idea Court puts the idea itself in the dock: who already builds it, what AI already knows, and whether the market has heard of it at all.",
}

export default function NewCourtPage() {
  return (
    <section className="px-4 py-16 md:py-24">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-4">
          <p className="text-[0.6875rem] font-semibold tracking-widest text-primary uppercase">
            Idea Court
          </p>
          <h1 className="font-heading text-4xl text-balance sm:text-5xl">
            Put your idea on trial.
          </h1>
          <p className="text-lg text-muted-foreground">
            You think the idea is new. The court will ask the market and the
            chatbots what they already know, and a grand jury will rule on what
            comes back. The idea is the one in the dock, never you.
          </p>
        </div>
        <OpenCourt />
        <YourCases />
        <p className="text-sm text-muted-foreground">
          If the court finds no case to answer, the idea is unclaimed and walks
          straight into naming. If it finds a case, you will meet the twenty
          people who built it first.
        </p>
      </div>
    </section>
  )
}
