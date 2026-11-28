import type { Metadata } from "next"
import { redirect } from "next/navigation"
import WelcomeForm from "@/components/welcome/welcome-form"
import { ApiError } from "@/lib/api"
import { getMeServer } from "@/lib/api-server"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Welcome",
  robots: { index: false, follow: false },
}

/** Only a path on this site may follow the welcome screen. */
function safePath(value: string | undefined): string {
  return value && /^\/(?![/\\])/.test(value) ? value : "/dashboard?welcome=1"
}

function suggestion(email: string): string {
  const word = email.split("@")[0].split(/[._+-]/)[0]
  return word.charAt(0).toUpperCase() + word.slice(1, 40)
}

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const user = await getMeServer().catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  })
  if (!user) redirect("/auth")
  const next = safePath((await searchParams).next)
  if (user.onboarded) redirect(next)
  return (
    <main>
      <WelcomeForm
        suggested={user.full_name ?? suggestion(user.email)}
        next={next}
      />
    </main>
  )
}
