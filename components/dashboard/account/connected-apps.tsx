"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { PaginationWindow } from "@/components/ui/pagination-window"
import { toastApiError } from "@/lib/api-errors"
import { disconnectApp, type ConnectedApp } from "@/lib/oauth"
import { REDITAB_URL } from "@/lib/reditab"
import { formatDateTime } from "@/lib/utils"

/** What we know about each app, for its card. */
const ABOUT: Record<string, { icon: string; url: string }> = {
  reditab: { icon: "/apps/reditab.svg", url: REDITAB_URL },
}

function Disconnect({ app }: { app: ConnectedApp }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function disconnect() {
    setBusy(true)
    try {
      await disconnectApp(app.client_id)
      setOpen(false)
      toast.success(`${app.name} is disconnected.`)
      router.refresh()
    } catch (error) {
      toastApiError(error, "Couldn't disconnect it. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="max-md:h-11">
          Disconnect
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect {app.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            It can no longer read your details, and signing in to it with
            UnclaimedbyAI will ask you again. Your account there is not deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(event) => {
              event.preventDefault()
              void disconnect()
            }}
          >
            {busy ? "Disconnecting…" : "Disconnect"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** One app: who it is, what it sees, since when, and the way out. */
function AppCard({ app }: { app: ConnectedApp }) {
  const about = ABOUT[app.client_id]
  return (
    <li className="flex flex-col gap-4 border bg-card p-4 md:flex-row md:items-center md:justify-between md:p-5">
      <div className="flex min-w-0 items-start gap-4">
        {about ? (
          <Image
            src={about.icon}
            alt=""
            width={48}
            height={48}
            unoptimized
            className="size-12 shrink-0 border"
          />
        ) : null}
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-2xl leading-none font-semibold">
              {app.name}
            </h3>
            <span className="border border-primary px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
              Connected
            </span>
          </div>
          <p className="text-sm">Sees your name and email.</p>
          <p className="text-sm text-muted-foreground">
            Since {formatDateTime(app.connected_at)}
            {app.last_used_at
              ? `, last sign-in ${formatDateTime(app.last_used_at)}`
              : ""}
          </p>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2 md:flex">
        {about ? (
          <Button asChild className="max-md:h-11">
            <a href={about.url} target="_blank" rel="noopener">
              Open {app.name}
            </a>
          </Button>
        ) : null}
        <Disconnect app={app} />
      </div>
    </li>
  )
}

export default function ConnectedAppsSection({
  apps,
  page,
  pageCount,
}: {
  apps: ConnectedApp[]
  page: number
  pageCount: number
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">Connected apps</h2>
        <p className="max-w-prose text-sm text-muted-foreground">
          Apps you sign in to with your UnclaimedbyAI account.
        </p>
      </div>

      {apps.length === 0 ? (
        <p className="border border-dashed p-6 text-sm text-muted-foreground">
          No apps yet. One appears here after you use Continue with
          UnclaimedbyAI on it.
        </p>
      ) : (
        <ul className="space-y-4">
          {apps.map((app) => (
            <AppCard key={app.client_id} app={app} />
          ))}
        </ul>
      )}

      <PaginationWindow
        currentPage={page}
        pageCount={pageCount}
        getHref={(target) => `/dashboard/account?tab=apps&page=${target}`}
      />
    </div>
  )
}
