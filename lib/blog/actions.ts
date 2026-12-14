"use server"

import { randomBytes } from "node:crypto"
import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { cookies, headers } from "next/headers"
import { SITE_URL } from "@/lib/site"
import { cleanCookie, whoFrom, type Who } from "./fingerprint"
import { sendLoginEmail } from "./email"
import { createSession, destroySession, requireEditor } from "./session"
import {
  addBoost,
  boostRateCount,
  commentRateCount,
  consumeLoginToken,
  createComment,
  createPost,
  deleteComment,
  getEditorByEmail,
  hashToken,
  moderateComment,
  removePosts,
  setPostsStatus,
  storeLoginToken,
  updateEditorSocials,
  updatePost,
} from "./store"
import { validateMdx } from "./validate"
import { FAQ_ANSWER_MAX_LENGTH } from "./config"
import { isSafeCoverUrl } from "./cover-image"
import { SOCIAL_PLATFORMS, composeSocialUrl } from "./socials"
import type {
  AuthorSocial,
  BoostState,
  CommentSubmitState,
  ContentIssue,
  LoginState,
  PostInput,
  SaveResult,
  SocialsFormState,
} from "./types"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const RESERVED_SLUGS = new Set(["page"])

function revalidateBlog(slugs: string[]) {
  updateTag("blog")
  revalidatePath("/blog")
  revalidatePath("/blog/page/[page]", "page")
  for (const slug of slugs) revalidatePath(`/blog/${slug}`)
  revalidatePath("/sitemap.xml")
}

function origin(): string {
  return process.env.NODE_ENV === "production"
    ? SITE_URL
    : "http://localhost:3000"
}

export async function requestLoginLink(
  _previous: LoginState,
  formData: FormData
): Promise<LoginState> {
  const raw = formData.get("email")
  const email = typeof raw === "string" ? raw.trim() : ""

  if (!EMAIL_PATTERN.test(email)) {
    return { status: "error", message: "Enter a valid email address." }
  }

  const editor = await getEditorByEmail(email)

  if (editor) {
    const token = randomBytes(32).toString("base64url")
    const stored = await storeLoginToken(editor.id, hashToken(token))

    if (stored) {
      try {
        await sendLoginEmail(
          editor.email,
          `${origin()}/admin/verify?token=${token}`
        )
      } catch (error) {
        console.error("Blog admin sign-in email failed", error)
      }
    }
  }

  return {
    status: "sent",
    message:
      "If that email belongs to an editor, a sign-in link is on its way. It expires in 15 minutes.",
  }
}

export async function verifyLoginToken(formData: FormData) {
  const token = formData.get("token")
  const editor =
    typeof token === "string" && token
      ? await consumeLoginToken(hashToken(token))
      : null

  if (!editor) redirect("/admin/login?error=link")

  await createSession(editor.id)
  redirect("/admin/blog")
}

export async function signOut() {
  await destroySession()
  redirect("/admin/login")
}

function checkFields(input: PostInput): ContentIssue[] {
  const issues: ContentIssue[] = []

  if (!input.title.trim()) issues.push({ message: "Add a title." })
  if (!SLUG_PATTERN.test(input.slug)) {
    issues.push({
      message:
        "The URL slug can only contain lowercase letters, numbers and hyphens.",
    })
  }
  if (RESERVED_SLUGS.has(input.slug)) {
    issues.push({ message: "That URL slug is reserved. Pick another." })
  }
  const cover = input.coverImageUrl?.trim() ?? ""
  if (cover && !isSafeCoverUrl(cover)) {
    issues.push({
      message:
        "The cover image URL must be a full https:// link or a path starting with '/'.",
    })
  }
  if (input.status === "published") {
    if (!input.excerpt.trim()) {
      issues.push({ message: "Add an excerpt before publishing." })
    }
    if (!input.bodyMdx.trim()) issues.push({ message: "The post is empty." })
    if (!input.faqs?.length) {
      issues.push({
        message: "Add at least one question and answer before publishing.",
      })
    } else {
      input.faqs.forEach((faq, index) => {
        if (!faq.question.trim() || !faq.answer.trim()) {
          issues.push({
            message: `FAQ row ${index + 1} needs both a question and an answer before publishing.`,
          })
        }
        if (faq.answer.length > FAQ_ANSWER_MAX_LENGTH) {
          issues.push({
            message: `Answer ${index + 1} is over ${FAQ_ANSWER_MAX_LENGTH} characters.`,
          })
        }
      })
    }
  }

  return issues
}

export async function saveSocials(
  _previous: SocialsFormState,
  formData: FormData
): Promise<SocialsFormState> {
  const editor = await requireEditor()

  const socials: AuthorSocial[] = []
  for (const platform of SOCIAL_PLATFORMS) {
    const raw = formData.get(platform.value)
    const value = typeof raw === "string" ? raw.trim() : ""
    if (!value) continue
    const url = composeSocialUrl(value, platform.prefix)
    if (!url) {
      return {
        ok: false,
        message: platform.prefix
          ? `${platform.label}: enter the handle only — letters, numbers, dots, underscores and hyphens.`
          : `${platform.label}: enter a full https:// link, or leave the field empty.`,
      }
    }
    socials.push({ platform: platform.value, url })
  }

  try {
    await updateEditorSocials(editor.id, socials)
  } catch (error) {
    console.error("Saving editor socials failed", error)
    return {
      ok: false,
      message: "Could not save the links. Try again in a moment.",
    }
  }

  updateTag("blog")
  return {
    ok: true,
    message: "Saved. These links now appear on every post you have written.",
  }
}

export async function savePost(input: PostInput): Promise<SaveResult> {
  const editor = await requireEditor()

  const issues = [...checkFields(input), ...validateMdx(input.bodyMdx)]
  if (issues.length) return { ok: false, issues }

  try {
    if (input.id) {
      const updated = await updatePost(input.id, input, editor.id)
      if (!updated) {
        return {
          ok: false,
          issues: [{ message: "This post no longer exists." }],
        }
      }

      revalidateBlog([updated.post.slug, updated.previousSlug])

      return { ok: true, post: updated.post }
    }

    const post = await createPost(input, editor.id)

    revalidateBlog([post.slug])

    return { ok: true, post }
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return {
        ok: false,
        issues: [{ message: "Another post already uses that URL slug." }],
      }
    }
    console.error("Saving blog post failed", error)
    return {
      ok: false,
      issues: [{ message: "Could not save the post. Try again in a moment." }],
    }
  }
}

const COMMENT_NAME_MAX = 60
const COMMENT_BODY_MAX = 2000
const COMMENT_LIMIT_WINDOW_MS = 10 * 60_000
const COMMENT_LIMIT_MAX = 5
const BOOST_LIMIT_WINDOW_MS = 60_000
const BOOST_LIMIT_MAX = 20
const BOOST_COOKIE = "bid"
const TWO_YEARS_SECONDS = 60 * 60 * 24 * 365 * 2

async function whoFromRequest(
  jar: Awaited<ReturnType<typeof cookies>>
): Promise<Who> {
  const existing = cleanCookie(jar.get(BOOST_COOKIE)?.value)
  let cookie = existing
  if (!cookie) {
    cookie = randomBytes(16).toString("hex")
    jar.set(BOOST_COOKIE, cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: TWO_YEARS_SECONDS,
      path: "/",
    })
  }
  return whoFrom(await headers(), cookie)
}

export async function submitComment(
  _previous: CommentSubmitState,
  formData: FormData
): Promise<CommentSubmitState> {
  const postId = Number.parseInt(
    typeof formData.get("postId") === "string"
      ? (formData.get("postId") as string)
      : "",
    10
  )
  const parentRaw = formData.get("parentId")
  const parentId =
    typeof parentRaw === "string" && parentRaw.trim() !== ""
      ? Number.parseInt(parentRaw, 10)
      : null
  const authorName =
    typeof formData.get("authorName") === "string"
      ? (formData.get("authorName") as string).trim()
      : ""
  const body =
    typeof formData.get("body") === "string"
      ? (formData.get("body") as string).trim()
      : ""
  const honeypot =
    typeof formData.get("website") === "string"
      ? (formData.get("website") as string)
      : ""

  if (honeypot) {
    return { ok: true, message: "Thanks, your comment was sent." }
  }
  if (!Number.isInteger(postId)) {
    return { ok: false, message: "That post no longer exists." }
  }
  if (authorName.length < 1 || authorName.length > COMMENT_NAME_MAX) {
    return {
      ok: false,
      message:
        "Add your name (up to 60 characters) so people know who wrote it.",
    }
  }
  if (body.length < 1 || body.length > COMMENT_BODY_MAX) {
    return {
      ok: false,
      message: "Your comment is empty. Write something first.",
    }
  }

  const jar = await cookies()
  const who = await whoFromRequest(jar)
  const recentComments = await commentRateCount(who, COMMENT_LIMIT_WINDOW_MS)
  if (recentComments >= COMMENT_LIMIT_MAX) {
    return {
      ok: false,
      message:
        "You've sent a lot of comments in a short time. Wait a few minutes and try again.",
    }
  }

  const created = await createComment({
    postId,
    parentId: parentId !== null && Number.isInteger(parentId) ? parentId : null,
    authorName,
    body,
    fingerprint: who.id,
  })
  if (!created) {
    return {
      ok: false,
      message: "We couldn't save your comment. Try again in a moment.",
    }
  }

  // The comment is pending, so the post page does not change yet;
  // approving it is what revalidates the page.
  return {
    ok: true,
    message: "Thanks! Your comment will appear once we've read it.",
  }
}

function commentId(formData: FormData): number | null {
  const raw = formData.get("id")
  const id = typeof raw === "string" ? Number.parseInt(raw, 10) : Number.NaN
  return Number.isInteger(id) ? id : null
}

export async function approveComment(formData: FormData) {
  await requireEditor()
  const id = commentId(formData)
  if (id === null) return
  const slug = await moderateComment(id, "approved")
  if (slug) revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin/blog/comments")
}

export async function rejectComment(formData: FormData) {
  await requireEditor()
  const id = commentId(formData)
  if (id === null) return
  const slug = await moderateComment(id, "rejected")
  if (slug) revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin/blog/comments")
}

export async function deleteCommentAction(formData: FormData) {
  await requireEditor()
  const id = commentId(formData)
  if (id === null) return
  const slug = await deleteComment(id)
  if (slug) revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin/blog/comments")
}

export async function boostSignal(
  _previous: BoostState,
  formData: FormData
): Promise<BoostState> {
  const postId = Number.parseInt(
    typeof formData.get("postId") === "string"
      ? (formData.get("postId") as string)
      : "",
    10
  )
  const commentRaw = formData.get("commentId")
  const commentId =
    typeof commentRaw === "string" && commentRaw.trim() !== ""
      ? Number.parseInt(commentRaw, 10)
      : null
  if (!Number.isInteger(postId)) {
    return { ok: false, boosted: false, message: "That post no longer exists." }
  }
  if (commentId !== null && !Number.isInteger(commentId)) {
    return {
      ok: false,
      boosted: false,
      message: "That comment no longer exists.",
    }
  }

  const jar = await cookies()
  const who = await whoFromRequest(jar)
  const recentBoosts = await boostRateCount(who, BOOST_LIMIT_WINDOW_MS)
  if (recentBoosts >= BOOST_LIMIT_MAX) {
    return {
      ok: false,
      boosted: false,
      message:
        "Easy there — that's a lot of boosts in a minute. Try again shortly.",
    }
  }

  const result = await addBoost({ postId, commentId, who })
  if (!result) {
    return {
      ok: false,
      boosted: false,
      message: "The boost didn't land. Try again in a moment.",
    }
  }

  // Counts are read live from /api/blog/boost-state, so a boost does not
  // need the page rebuilt. Revalidating here let anyone spend ISR writes.
  return result.inserted
    ? {
        ok: true,
        boosted: true,
        inserted: true,
        message: "Thanks, your boost was counted.",
      }
    : {
        ok: true,
        boosted: true,
        inserted: false,
        message: "You already boosted this one.",
      }
}

export type BulkResult =
  { ok: true; changed: number } | { ok: false; message: string }

/** Publish, unpublish or delete several posts from the admin's table. */
export async function bulkPosts(
  ids: number[],
  action: "publish" | "unpublish" | "delete"
): Promise<BulkResult> {
  await requireEditor()
  const clean = [...new Set(ids)].filter((id) => Number.isInteger(id) && id > 0)
  if (clean.length === 0 || clean.length > 100) {
    return { ok: false, message: "Choose between 1 and 100 posts." }
  }
  try {
    const slugs =
      action === "delete"
        ? await removePosts(clean)
        : await setPostsStatus(
            clean,
            action === "publish" ? "published" : "draft"
          )
    revalidateBlog(slugs)
    return { ok: true, changed: slugs.length }
  } catch (error) {
    console.error("Bulk post action failed", error)
    return { ok: false, message: "That did not go through. Try again." }
  }
}
