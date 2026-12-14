import Link from "next/link"
import { Button } from "@/components/ui/button"

/**
 * The 404 body, without any page chrome. Each area's not-found file
 * wraps it in that area's own frame: the root one adds the public
 * header and footer for unmatched URLs, while the public, dashboard
 * and admin ones render inside layouts that already have theirs.
 */
export default function NotFoundContent() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-20 md:py-28">
      <section className="w-full space-y-4 sm:text-center">
        <h1 className="font-heading text-7xl leading-none font-medium tracking-tight text-primary sm:text-8xl md:text-9xl">
          404
        </h1>
        <h2 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Page not found.
        </h2>
        <p className="mx-auto max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
          This page does not exist or has moved.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2 sm:justify-center">
          <Button asChild className="max-sm:w-full">
            <Link href="/">Back to home</Link>
          </Button>
          <Button variant="outline" asChild className="max-sm:w-full">
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
