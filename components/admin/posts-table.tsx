"use client"

// The posts table: pick any number of rows, then publish, unpublish or
// delete them together. Filters live in the address, so they survive a
// reload and can be shared; this part only holds the selection.
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { bulkPosts } from "@/lib/blog/actions"
import type { AdminPostRow } from "@/lib/blog/types"
import { formatDateTime } from "@/lib/utils"

export default function PostsTable({ posts }: { posts: AdminPostRow[] }) {
  const router = useRouter()
  const [chosen, setChosen] = useState<number[]>([])
  const [confirming, setConfirming] = useState(false)
  const [pending, startTransition] = useTransition()
  const all = posts.length > 0 && posts.every((p) => chosen.includes(p.id))

  function toggle(id: number) {
    setChosen((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    )
  }

  function run(action: "publish" | "unpublish" | "delete") {
    const ids = chosen
    startTransition(async () => {
      const result = await bulkPosts(ids, action)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      const verb =
        action === "delete"
          ? "deleted"
          : action === "publish"
            ? "published"
            : "moved to drafts"
      toast.success(
        `${result.changed} ${result.changed === 1 ? "post" : "posts"} ${verb}.`
      )
      setChosen([])
      setConfirming(false)
      router.refresh()
    })
  }

  return (
    <div className="space-y-3">
      {chosen.length ? (
        <div
          role="toolbar"
          aria-label="Actions for the chosen posts"
          className="sticky top-20 z-20 flex flex-wrap items-center gap-2 border bg-card p-3"
        >
          <span className="mr-auto text-sm font-medium">
            {chosen.length} chosen
          </span>
          <Button size="sm" disabled={pending} onClick={() => run("publish")}>
            Publish
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => run("unpublish")}
          >
            Move to drafts
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={pending}
            onClick={() => setConfirming(true)}
          >
            Delete
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setChosen([])}>
            Clear
          </Button>
        </div>
      ) : null}

      <div className="border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Choose every post on this page"
                  checked={all}
                  onCheckedChange={() =>
                    setChosen(all ? [] : posts.map((p) => p.id))
                  }
                />
              </TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Boosts</TableHead>
              <TableHead className="text-right">Comments</TableHead>
              <TableHead>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow
                key={post.id}
                data-state={chosen.includes(post.id) ? "selected" : undefined}
                className={chosen.includes(post.id) ? "bg-primary/5" : ""}
              >
                <TableCell>
                  <Checkbox
                    aria-label={`Choose ${post.title || "Untitled"}`}
                    checked={chosen.includes(post.id)}
                    onCheckedChange={() => toggle(post.id)}
                  />
                </TableCell>
                <TableCell className="max-w-md">
                  <Link
                    href={`/admin/blog/${post.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {post.title || "Untitled"}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {post.authorName}
                    {post.tags.length ? `, ${post.tags.join(", ")}` : ""}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      post.status === "published" ? "default" : "secondary"
                    }
                  >
                    {post.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {post.boosts}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {post.comments}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDateTime(post.updatedAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete {chosen.length} {chosen.length === 1 ? "post" : "posts"}?
            </DialogTitle>
            <DialogDescription>
              Their comments and boosts go with them. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => run("delete")}
            >
              {pending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
