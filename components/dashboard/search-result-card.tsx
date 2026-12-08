"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BrandfetchIcon,
  Delete02Icon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons"
import { formatDateTime } from "@/lib/utils"
import {
  Avatar,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { deleteSearch, restoreSearch, updateSearch } from "@/lib/api"
import { TierBadge } from "@/components/tier-badge"
import type { GradeTier } from "@/lib/name-results"

export type SearchResultCardProps = {
  id: string
  query: string
  nameCount: number
  topPick: { name: string; logo: string } | null
  namesPreview: { name: string; logo: string }[]
  createdAt: string
  tier?: GradeTier
  /** The best name's score out of 100, once any name is checked. */
  score?: number | null
  /** Whether the best name's .com is free; null when unknown. */
  comFree?: boolean | null
  /** Set when the row can be ticked, pinned and flagged as new. */
  picker?: {
    selected: boolean
    onSelect: (value: boolean) => void
    pinned: boolean
    onPin: () => void
    isNew: boolean
  }
}

export function SearchResultCard({
  id,
  query,
  nameCount,
  namesPreview,
  topPick,
  createdAt,
  tier,
  score,
  comFree,
  picker,
}: SearchResultCardProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(query)

  async function rename(event: React.FormEvent) {
    event.preventDefault()
    const next = draft.trim()
    if (!next || next === query) {
      setRenaming(false)
      return
    }
    setBusy(true)
    try {
      await updateSearch(Number(id), next)
      setRenaming(false)
      router.refresh()
      toast.success("Renamed.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The rename failed.")
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await deleteSearch(Number(id))
      router.refresh()
      toast(`“${query}” retired.`, {
        duration: 6000,
        action: {
          label: "Undo",
          onClick: () => {
            void restoreSearch(Number(id))
              .then(() => {
                router.refresh()
                toast.success(`“${query}” is back in your history.`)
              })
              .catch((error: unknown) => {
                toast.error(
                  error instanceof Error
                    ? error.message
                    : "Could not bring that back."
                )
              })
          },
        },
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The delete failed.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`group relative ${picker?.selected ? "bg-primary/5" : ""}`}>
      {picker ? (
        <Checkbox
          checked={picker.selected}
          onCheckedChange={(value) => picker.onSelect(value === true)}
          aria-label={`Choose the search "${query}"`}
          className="absolute top-5 left-2 z-10"
        />
      ) : null}
      <Link
        href={`/dashboard/history/${id}`}
        as={`/dashboard/history/${id}`}
        className="block"
      >
        <div className={`py-4 pr-2 ${picker ? "pl-8" : "pl-2"}`}>
          <div className="flex items-start justify-between gap-6 px-1">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="space-y-1">
                <h5 className="line-clamp-3 truncate font-heading text-lg font-semibold md:text-xl">
                  {picker?.isNew ? (
                    <span className="mr-2 border border-primary px-1.5 py-0.5 align-middle font-sans text-[0.625rem] font-semibold tracking-widest text-primary uppercase">
                      New
                    </span>
                  ) : null}
                  {picker?.pinned ? (
                    <span className="mr-2 align-middle font-sans text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                      Pinned
                    </span>
                  ) : null}
                  {query}
                </h5>
                <p className="text-xs leading-4 text-muted-foreground">
                  {formatDateTime(createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {topPick ? (
                  <>
                    <Avatar size="sm">
                      <AvatarImage src={topPick.logo} alt={topPick.name} />
                      <AvatarFallback>
                        <HugeiconsIcon
                          icon={BrandfetchIcon}
                          className="size-4"
                        />
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium italic">
                      <span className="text-primary">{topPick.name}</span> is
                      the top pick
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    {nameCount
                      ? `${nameCount} ${nameCount === 1 ? "name" : "names"}, none checked yet`
                      : "No names yet"}
                  </p>
                )}
                {typeof score === "number" ? (
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {score}
                    <span className="text-muted-foreground">/100</span>
                  </span>
                ) : null}
                {tier && <TierBadge tier={tier} />}
                {comFree === null || comFree === undefined ? null : (
                  <span
                    className={`text-xs font-semibold ${comFree ? "text-green-700 dark:text-green-400" : "text-muted-foreground"}`}
                  >
                    .com {comFree ? "free" : "taken"}
                  </span>
                )}
                {topPick ? (
                  <span className="text-xs text-muted-foreground">
                    {nameCount} {nameCount === 1 ? "name" : "names"}
                  </span>
                ) : null}
              </div>
            </div>

            <AvatarGroup className="max-sm:hidden">
              {namesPreview.map((name, index) => (
                <Avatar key={index}>
                  <AvatarImage src={name.logo} alt={name.name} />
                  <AvatarFallback>
                    <HugeiconsIcon icon={BrandfetchIcon} className="size-4" />
                  </AvatarFallback>
                </Avatar>
              ))}
              {nameCount > namesPreview.length ? (
                <AvatarGroupCount>
                  +{nameCount - namesPreview.length}
                </AvatarGroupCount>
              ) : null}
            </AvatarGroup>
          </div>
        </div>
      </Link>

      <div className="z-10 flex justify-end px-2 pb-2 opacity-100 transition-opacity focus-visible:opacity-100 sm:absolute sm:right-2 sm:bottom-3 sm:p-0 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
        {picker ? (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={picker.pinned}
            aria-label={`${picker.pinned ? "Unpin" : "Pin"} the search "${query}"`}
            className="text-xs text-muted-foreground hover:text-primary"
            onClick={picker.onPin}
          >
            {picker.pinned ? "Unpin" : "Pin"}
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Rename the search "${query}"`}
          className="text-muted-foreground hover:text-primary"
          disabled={busy}
          onClick={() => {
            setDraft(query)
            setRenaming(true)
          }}
        >
          <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete the search "${query}"`}
              className="text-muted-foreground hover:text-destructive"
              disabled={busy}
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this search?</AlertDialogTitle>
              <AlertDialogDescription>
                The names it generated stop being reachable, and the
                month&apos;s search slot it used comes back. Undo sits in the
                toast for a few seconds after.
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
                {busy ? "Deleting..." : "Delete search"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename this search</DialogTitle>
          </DialogHeader>
          <form onSubmit={(event) => void rename(event)} className="space-y-4">
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Search brief"
              maxLength={400}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              The brief is the title everywhere this search appears — history,
              breadcrumbs, and the report header.
            </p>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setRenaming(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy || !draft.trim()}>
                {busy ? "Saving..." : "Save name"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
