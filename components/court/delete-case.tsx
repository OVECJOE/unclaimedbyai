"use client"

// Deleting one Idea Court case, with its record, its files and its docket
// entry. Offered only when no trial is under way. The action lives in a
// small "Case actions" menu so it is never one stray tap from a button
// people use all the time.
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { Delete02Icon, MoreVerticalIcon } from "@hugeicons/core-free-icons"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toastApiError } from "@/lib/api-errors"
import { deleteCourt } from "@/lib/court"

export default function CaseMenu({
  id,
  brief,
  goTo,
  variant = "menu",
}: {
  id: string
  brief: string
  /** Where to go after it is gone. Without it the page refreshes. */
  goTo?: string
  /** A trash button like a search row's, or the "Case actions" menu. */
  variant?: "menu" | "icon"
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function remove() {
    setBusy(true)
    try {
      await deleteCourt(id)
      toast.success("Case deleted.")
      setOpen(false)
      if (goTo) router.push(goTo)
      else router.refresh()
    } catch (error) {
      toastApiError(error, "The case could not be deleted. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {variant === "icon" ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete the case "${brief}"`}
          className="text-muted-foreground hover:text-destructive"
          onClick={() => setOpen(true)}
        >
          <HugeiconsIcon icon={Delete02Icon} className="size-4" />
        </Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Case actions"
            >
              <HugeiconsIcon icon={MoreVerticalIcon} className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setOpen(true)}
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-4" />
              Delete case
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this case?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{brief.length > 90 ? `${brief.slice(0, 90)}…` : brief}
              &rdquo; goes for good, with its record, its files and its place on
              the public docket. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void remove()
              }}
            >
              {busy ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
