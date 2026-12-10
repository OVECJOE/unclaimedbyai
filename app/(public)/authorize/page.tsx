import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import AuthorizeCard from "@/components/connect/authorize-card"
import LetterField from "@/components/fields/letter-field"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { apiServer, isLoggedOut } from "@/lib/api-server"
import type { PendingSignIn } from "@/lib/oauth"

export const metadata: Metadata = {
  title: "Continue with UnclaimedbyAI",
  robots: { index: false, follow: false },
}

function Dead({ title, detail }: { title: string; detail: string }) {
  return (
    <div
      data-field-avoid
      className="mx-auto max-w-md space-y-4 border bg-background p-6 sm:p-8"
    >
      <h1 className="font-heading text-4xl leading-tight">{title}</h1>
      <p className="text-muted-foreground">{detail}</p>
      <Button asChild size="lg" variant="outline" className="w-full">
        <Link href="/">Go to UnclaimedbyAI</Link>
      </Button>
    </div>
  )
}

export default async function AuthorizePage({
  searchParams,
}: {
  searchParams: Promise<{ r?: string; error?: string }>
}) {
  const { r: request } = await searchParams
  let body: React.ReactNode

  if (!request) {
    body = (
      <Dead
        title="That app can't sign you in"
        detail="The link it sent you here with is not one we recognise. Go back to the app and try again."
      />
    )
  } else {
    const signIn = `/auth?next=${encodeURIComponent(`/authorize?r=${encodeURIComponent(request)}`)}`
    let pending: PendingSignIn | null = null
    try {
      pending = await apiServer<PendingSignIn>(
        `/api/v1/oauth/requests/${encodeURIComponent(request)}`
      )
    } catch (error) {
      if (isLoggedOut(error)) redirect(signIn)
      if (!(error instanceof ApiError && error.status === 404)) throw error
    }
    body = pending ? (
      <AuthorizeCard request={request} pending={pending} />
    ) : (
      <Dead
        title="That sign-in expired"
        detail="Go back to the app and press its sign-in button again."
      />
    )
  }

  return (
    <section className="relative isolate overflow-hidden px-4 py-14 md:py-24">
      <LetterField quiet fade="both" />
      {body}
    </section>
  )
}
