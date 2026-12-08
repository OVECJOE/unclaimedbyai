"use client"

// Delete one Idea Court case, with its record, its files and its docket
// entry. Offered only when no trial is under way.
import { useState } from "react"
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
import { toastApiError } from "@/lib/api-errors"
import { deleteCourt } from "@/lib/court"

export default function DeleteCase({
  id,
  brief,
  goTo,
  size = "sm",
}: {
  id: string
  brief: string
  /** Where to go after it is gone. Without it the page refreshes. */
  goTo?: string
  size?: "sm" | "xs"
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
      router.refresh()
    } catch (error) {
      toastApiError(error, "The case could not be deleted. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size={size}>
          Delete
        </Button>
      </AlertDialogTrigger>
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
  )
}
