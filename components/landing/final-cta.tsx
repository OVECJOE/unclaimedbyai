import Link from "next/link"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import { Button } from "@/components/ui/button"
import LetterField from "@/components/fields/letter-field"

/**
 * The closing argument: a full-bleed band with the brand line set huge,
 * and two ways in. It points back at the hero prompter rather than
 * mounting a second one. Behind it, names get taken one by one while
 * you read; click near a free one to claim it first.
 */
export default function FinalCta({
  signedIn,
  names = [],
}: {
  signedIn: boolean
  names?: string[]
}) {
  return (
    <section className="dark relative isolate overflow-hidden bg-[#1c0840] px-4 py-24 text-foreground md:py-32">
      <LetterField names={names} mode="claim" fade="both" />
      <div className="mx-auto max-w-7xl space-y-8 sm:text-center">
        <h2
          data-field-avoid
          className="font-heading text-5xl leading-[0.98] tracking-tight text-balance md:text-6xl"
        >
          Got an idea in mind?{" "}
          <span className="text-primary">See who else does.</span>
        </h2>
        <p
          data-field-avoid
          className="max-w-xl text-lg text-muted-foreground sm:mx-auto"
        >
          The indictment hearing is free, takes about a minute, and needs no
          account. So does the first check of any name.
        </p>
        <div
          data-field-avoid
          className="mx-auto flex w-full flex-col gap-3 sm:w-fit sm:flex-row"
        >
          <Button asChild size="lg" className="h-12 px-10">
            <Link href="/court/new">Put your idea on trial</Link>
          </Button>
          <FocusPrompterButton variant="outline" className="h-12 px-10">
            Check a name now
          </FocusPrompterButton>
          <Button asChild variant="outline" size="lg" className="h-12 px-10">
            <Link href={signedIn ? "/dashboard" : "/auth"}>
              {signedIn ? "Open your dashboard" : "Create a free account"}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
