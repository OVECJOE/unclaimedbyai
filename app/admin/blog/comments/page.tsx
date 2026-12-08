import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import ModerationKeys from "@/components/admin/moderation-keys"
import {
  DeleteCommentButton,
  ModerationButtons,
} from "@/components/admin/comment-moderation"
import {
  countPendingComments,
  listPendingComments,
  listRecentApprovedComments,
} from "@/lib/blog/store"
import { requireEditor } from "@/lib/blog/session"
import type { AdminCommentRow } from "@/lib/blog/types"
import { formatDateTime } from "@/lib/utils"

const MAX_RENDERED_PENDING = 100

function CommentCard({
  comment,
  children,
}: {
  comment: AdminCommentRow
  children: React.ReactNode
}) {
  return (
    <div
      data-comment-card
      tabIndex={-1}
      className="space-y-2 border p-4 outline-none focus-visible:border-primary focus-visible:bg-primary/5"
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">{comment.authorName}</span>
        <span className="text-muted-foreground">
          {formatDateTime(comment.createdAt)}
        </span>
        <Link
          href={`/blog/${comment.postSlug}`}
          target="_blank"
          className="text-primary underline-offset-4 hover:underline"
        >
          {comment.postTitle || "Untitled"}
        </Link>
        {comment.parentId !== null ? (
          <Badge variant="secondary">reply</Badge>
        ) : null}
      </div>
      <p className="text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap">
        {comment.body}
      </p>
      {children}
    </div>
  )
}

export default async function AdminCommentsPage() {
  await requireEditor()
  const [pending, approved, pendingCount] = await Promise.all([
    listPendingComments(),
    listRecentApprovedComments(20),
    countPendingComments(),
  ])
  const rendered = pending.slice(0, MAX_RENDERED_PENDING)

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <h1 className="font-heading text-4xl font-semibold">Comments</h1>
        {pendingCount ? (
          <Badge variant="default">{pendingCount} pending</Badge>
        ) : null}
      </div>

      <section className="space-y-4">
        <h2 className="font-heading text-2xl">Awaiting approval</h2>
        {pending.length ? (
          <>
            {pending.length > MAX_RENDERED_PENDING ? (
              <p className="text-sm text-muted-foreground">
                The queue is long, so only the first {MAX_RENDERED_PENDING} of{" "}
                {pending.length} show here. Moderate a few and reload to bring
                the rest up.
              </p>
            ) : null}
            <ModerationKeys />
            <p className="text-xs text-muted-foreground">
              Keys: J and K move between comments, A approves, R rejects.
            </p>
            <div className="space-y-4">
              {rendered.map((comment) => (
                <CommentCard key={comment.id} comment={comment}>
                  <ModerationButtons id={comment.id} />
                </CommentCard>
              ))}
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">
            Queue clear. Nothing awaiting approval.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-2xl">Recently approved</h2>
        {approved.length ? (
          <div className="space-y-4">
            {approved.map((comment) => (
              <CommentCard key={comment.id} comment={comment}>
                <DeleteCommentButton id={comment.id} />
              </CommentCard>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No approved comments yet.</p>
        )}
      </section>
    </div>
  )
}
