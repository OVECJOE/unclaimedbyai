import { Button } from "@/components/ui/button"

/** The standing reminder on a visitor's pages: one tap makes the account. */
export default function KeepNames({
  email,
  busy = false,
  onSignUp,
}: {
  email: string
  busy?: boolean
  onSignUp: () => void
}) {
  return (
    <div className="flex flex-col gap-4 border bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <p className="font-heading text-2xl font-semibold">
          Keep these names for good
        </p>
        <p className="text-sm break-words text-muted-foreground">
          Free account for {email}. Adds chatbot checks and a watchlist.
        </p>
      </div>
      <Button size="lg" disabled={busy} onClick={onSignUp}>
        {busy ? "One moment…" : "Sign up in one tap"}
      </Button>
    </div>
  )
}
