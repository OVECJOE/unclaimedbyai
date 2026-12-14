import "server-only"
import { createHash } from "node:crypto"
import { cache } from "react"
import { getSql } from "./db"
import { tagToSlug } from "./tags"
import type { Who } from "./fingerprint"
import type {
  AdminCommentRow,
  AdminPostFilter,
  AdminPostRow,
  AdminStats,
  AuthorSocial,
  BlogComment,
  BlogFaq,
  CommentStatus,
  Editor,
  Paged,
  Post,
  PostInput,
  PostRedirect,
  PostStatus,
  PostSummary,
} from "./types"

type PostRow = {
  id: number
  slug: string
  title: string
  excerpt: string
  cover_image_url: string | null
  cover_image_width: number | null
  cover_image_height: number | null
  body_mdx: string
  reading_minutes: number
  status: PostStatus
  published_at: Date | string | null
  updated_at: Date | string
  seo_title: string | null
  seo_description: string | null
  tags: string[]
  faqs: BlogFaq[]
  author_name: string
  author_avatar_url: string | null
  author_socials: AuthorSocial[] | null
}

type SummaryRow = Pick<
  PostRow,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "cover_image_url"
  | "cover_image_width"
  | "cover_image_height"
  | "published_at"
  | "updated_at"
  | "tags"
  | "author_name"
  | "author_avatar_url"
  | "author_socials"
  | "reading_minutes"
>

type EditorRow = {
  id: number
  email: string
  name: string
  avatar_url: string | null
  socials: AuthorSocial[] | null
}

// Reading time at 230 words a minute, the usual adult silent-reading
// pace, counted in Postgres so list pages never ship whole bodies.
const READING_MINUTES = `greatest(1, round(coalesce(array_length(
    regexp_split_to_array(btrim(p.body_mdx), '\\s+'), 1), 0) / 230.0))::int
    as reading_minutes`

const POST_SELECT = `
  select p.id::int as id, p.slug, p.title, p.excerpt, p.cover_image_url,
    ${READING_MINUTES},
    p.cover_image_width::int as cover_image_width,
    p.cover_image_height::int as cover_image_height,
    p.body_mdx, p.status, p.published_at, p.updated_at, p.seo_title,
    p.seo_description, p.tags, p.faqs, e.name as author_name,
    e.avatar_url as author_avatar_url, e.socials as author_socials
  from blog_posts p
  join blog_editors e on e.id = p.author_id`

const SUMMARY_SELECT = `
  select p.id::int as id, p.slug, p.title, p.excerpt, p.cover_image_url,
    ${READING_MINUTES},
    p.cover_image_width::int as cover_image_width,
    p.cover_image_height::int as cover_image_height,
    p.published_at, p.updated_at, p.tags, e.name as author_name,
    e.avatar_url as author_avatar_url, e.socials as author_socials
  from blog_posts p
  join blog_editors e on e.id = p.author_id`

function iso(value: Date | string): string {
  return new Date(value).toISOString()
}

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    coverImageWidth: row.cover_image_width,
    coverImageHeight: row.cover_image_height,
    bodyMdx: row.body_mdx,
    readingMinutes: row.reading_minutes,
    status: row.status,
    publishedAt: row.published_at ? iso(row.published_at) : null,
    updatedAt: iso(row.updated_at),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    tags: row.tags,
    faqs: row.faqs ?? [],
    author: {
      name: row.author_name,
      avatarUrl: row.author_avatar_url,
      socials: row.author_socials ?? [],
    },
  }
}

function toSummary(row: SummaryRow): PostSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    coverImageWidth: row.cover_image_width,
    coverImageHeight: row.cover_image_height,
    publishedAt: row.published_at ? iso(row.published_at) : null,
    updatedAt: iso(row.updated_at),
    author: {
      name: row.author_name,
      avatarUrl: row.author_avatar_url,
      socials: row.author_socials ?? [],
    },
    tags: row.tags,
    readingMinutes: row.reading_minutes,
  }
}

function configured(): boolean {
  return Boolean(process.env.BLOG_DATABASE_URL)
}

function toEditor(row: EditorRow): Editor {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatar_url,
    socials: row.socials ?? [],
  }
}

async function queryPosts(text: string, params: unknown[] = []) {
  return (await getSql().query(text, params)) as unknown as PostRow[]
}

export async function listPublishedPostsPage(
  page: number,
  pageSize: number
): Promise<Paged<PostSummary>> {
  if (!configured()) return { items: [], total: 0 }

  const sql = getSql()
  const [rows, counts] = await Promise.all([
    sql.query(
      `${SUMMARY_SELECT} where p.status = 'published'
       order by p.published_at desc, p.id desc limit $1 offset $2`,
      [pageSize, (page - 1) * pageSize]
    ) as unknown as Promise<SummaryRow[]>,
    sql`
      select count(*)::int as total from blog_posts where status = 'published'
    ` as unknown as Promise<{ total: number }[]>,
  ])

  return { items: rows.map(toSummary), total: counts[0]?.total ?? 0 }
}

export type TopPost = PostSummary & { boosts: number }

/**
 * The landing page's "most boosted" trio. Boosts are the blog's only
 * popularity signal (blog_signals rows on the post itself); a post with
 * no boosts yet is not penalized, because the tie-break is recency, so a
 * fresh blog simply shows its newest three.
 */
export async function listTopPublishedPosts(limit: number): Promise<TopPost[]> {
  if (!configured()) return []

  const sql = getSql()
  const rows = (await sql`
    select p.id::int as id, p.slug, p.title, p.excerpt, p.cover_image_url,
      p.cover_image_width::int as cover_image_width,
      p.cover_image_height::int as cover_image_height,
      p.published_at, p.updated_at, p.tags, e.name as author_name,
      e.avatar_url as author_avatar_url, e.socials as author_socials,
      greatest(1, round(coalesce(array_length(
        regexp_split_to_array(btrim(p.body_mdx), '\\s+'), 1), 0) / 230.0))::int
        as reading_minutes,
      count(s.id)::int as boosts
    from blog_posts p
    join blog_editors e on e.id = p.author_id
    left join blog_signals s on s.post_id = p.id and s.comment_id is null
    where p.status = 'published'
    group by p.id, e.id
    order by count(s.id) desc, p.published_at desc, p.id desc
    limit ${limit}
  `) as unknown as (SummaryRow & { boosts: number })[]

  return rows.map((row) => ({ ...toSummary(row), boosts: row.boosts }))
}

export async function listPublishedForSitemap(): Promise<
  { slug: string; updatedAt: string }[]
> {
  if (!configured()) return []

  const sql = getSql()
  const rows = (await sql`
    select slug, updated_at from blog_posts
    where status = 'published' order by updated_at desc
  `) as { slug: string; updated_at: Date | string }[]

  return rows.map((row) => ({
    slug: row.slug,
    updatedAt: iso(row.updated_at),
  }))
}

export async function listPublishedSlugs(): Promise<string[]> {
  if (!configured()) return []
  const sql = getSql()
  const rows = (await sql`
    select slug from blog_posts where status = 'published'
  `) as { slug: string }[]
  return rows.map((row) => row.slug)
}

export type TagSummary = { tag: string; slug: string; count: number }

/**
 * Every tag on a published post with its archive URL and article count.
 * The slug is derived (see tagToSlug), so two written forms of the same
 * tag merge into one archive whose display name is whichever appeared
 * first; counts are summed before sorting so the blog index can show
 * the busiest topics first.
 */
export const listPublishedTags = cache(
  async function listPublishedTags(): Promise<TagSummary[]> {
    if (!configured()) return []

    const sql = getSql()
    const rows = (await sql`
    select unnest(tags) as tag, count(*)::int as count
    from blog_posts where status = 'published'
    group by 1
  `) as { tag: string; count: number }[]

    const bySlug = new Map<string, TagSummary>()
    for (const row of rows) {
      const slug = tagToSlug(row.tag)
      if (!slug) continue
      const existing = bySlug.get(slug)
      if (existing) existing.count += row.count
      else bySlug.set(slug, { tag: row.tag, slug, count: row.count })
    }

    return [...bySlug.values()].sort(
      (a, b) => b.count - a.count || a.tag.localeCompare(b.tag)
    )
  }
)

/**
 * All published posts carrying a tag, newest first. Returns null for a
 * tag that does not exist (drives notFound on the archive route).
 *
 * The filter runs in JS on the full published list instead of matching
 * the array in SQL: normalization has to stay identical to tagToSlug on
 * both sides, and a blog's published set is small enough that one extra
 * read of the summary columns is cheaper than a subtly divergent regex.
 */
export const listPublishedPostsByTag = cache(
  async function listPublishedPostsByTag(
    tagSlug: string
  ): Promise<PostSummary[] | null> {
    if (!configured()) return null

    const tags = await listPublishedTags()
    if (!tags.some((entry) => entry.slug === tagSlug)) return null

    const sql = getSql()
    const rows = (await sql.query(
      `${SUMMARY_SELECT} where p.status = 'published'
       order by p.published_at desc, p.id desc`
    )) as SummaryRow[]

    return rows
      .map(toSummary)
      .filter((post) => post.tags.some((tag) => tagToSlug(tag) === tagSlug))
  }
)

/**
 * What to read next: the posts sharing the most tags with this one,
 * newest first among equals, so a post with no overlap still gets the
 * latest writing rather than nothing.
 */
export async function listRelatedPosts(
  postId: number,
  tags: string[],
  limit: number
): Promise<PostSummary[]> {
  if (!configured()) return []

  const rows = (await getSql().query(
    `${SUMMARY_SELECT} where p.status = 'published' and p.id <> $1
     order by cardinality(array(
       select unnest(p.tags) intersect select unnest($2::text[])
     )) desc, p.published_at desc, p.id desc
     limit $3`,
    [postId, tags, limit]
  )) as SummaryRow[]

  return rows.map(toSummary)
}

export const getPublishedPost = cache(async function getPublishedPost(
  slug: string
): Promise<Post | PostRedirect | null> {
  if (!configured()) return null
  const rows = await queryPosts(
    `${POST_SELECT} where p.slug = $1 and p.status = 'published'`,
    [slug]
  )
  if (rows[0]) return toPost(rows[0])

  const sql = getSql()
  const redirects = (await sql`
    select p.slug from blog_slug_redirects r
    join blog_posts p on p.id = r.post_id
    where r.old_slug = ${slug} and p.status = 'published'
  `) as { slug: string }[]

  return redirects[0] ? { redirectTo: redirects[0].slug } : null
})

export async function getPostById(id: number): Promise<Post | null> {
  const rows = await queryPosts(`${POST_SELECT} where p.id = $1`, [id])
  return rows[0] ? toPost(rows[0]) : null
}

export async function createPost(
  input: PostInput,
  editorId: number
): Promise<Post> {
  const sql = getSql()
  const [created] = (await sql`
    insert into blog_posts (
      slug, title, excerpt, cover_image_url, cover_image_width,
      cover_image_height, body_mdx, status, published_at,
      author_id, seo_title, seo_description, tags, faqs
    ) values (
      ${input.slug}, ${input.title}, ${input.excerpt}, ${input.coverImageUrl},
      ${input.coverImageWidth}, ${input.coverImageHeight},
      ${input.bodyMdx}, ${input.status},
      case when ${input.status} = 'published' then now() else null end,
      ${editorId}, ${input.seoTitle}, ${input.seoDescription},
      ${input.tags}::text[],
      ${JSON.stringify(input.faqs ?? [])}::jsonb
    ) returning id::int as id
  `) as { id: number }[]

  await sql`
    insert into blog_post_revisions (post_id, title, body_mdx, edited_by)
    values (${created.id}, ${input.title}, ${input.bodyMdx}, ${editorId})
  `

  return (await getPostById(created.id))!
}

export async function updatePost(
  id: number,
  input: PostInput,
  editorId: number
): Promise<{ post: Post; previousSlug: string } | null> {
  const previous = await getPostById(id)
  if (!previous) return null

  const sql = getSql()
  const contentChanged =
    previous.title !== input.title || previous.bodyMdx !== input.bodyMdx
  const slugChanged = previous.slug !== input.slug

  await sql.transaction([
    sql`delete from blog_slug_redirects where old_slug = ${input.slug}`,
    sql`
      update blog_posts set
        slug = ${input.slug},
        title = ${input.title},
        excerpt = ${input.excerpt},
        cover_image_url = ${input.coverImageUrl},
        cover_image_width = ${input.coverImageWidth},
        cover_image_height = ${input.coverImageHeight},
        body_mdx = ${input.bodyMdx},
        status = ${input.status},
        published_at = case
          when ${input.status} = 'published' then coalesce(published_at, now())
          else published_at
        end,
        seo_title = ${input.seoTitle},
        seo_description = ${input.seoDescription},
        tags = ${input.tags}::text[],
        faqs = ${JSON.stringify(input.faqs ?? [])}::jsonb
      where id = ${id}
    `,
    ...(slugChanged
      ? [
          sql`
            insert into blog_slug_redirects (old_slug, post_id)
            values (${previous.slug}, ${id})
            on conflict (old_slug) do update set post_id = excluded.post_id
          `,
        ]
      : []),
    ...(contentChanged
      ? [
          sql`
            insert into blog_post_revisions (post_id, title, body_mdx, edited_by)
            values (${id}, ${input.title}, ${input.bodyMdx}, ${editorId})
          `,
        ]
      : []),
  ])

  const post = await getPostById(id)
  return post ? { post, previousSlug: previous.slug } : null
}

export async function getEditorByEmail(email: string): Promise<Editor | null> {
  const sql = getSql()
  const rows = (await sql`
    select id::int as id, email, name, avatar_url, socials
    from blog_editors where lower(email) = ${email.toLowerCase()}
  `) as EditorRow[]
  return rows[0] ? toEditor(rows[0]) : null
}

export async function getEditorById(id: number): Promise<Editor | null> {
  const sql = getSql()
  const rows = (await sql`
    select id::int as id, email, name, avatar_url, socials
    from blog_editors where id = ${id}
  `) as EditorRow[]
  return rows[0] ? toEditor(rows[0]) : null
}

export async function updateEditorSocials(
  editorId: number,
  socials: AuthorSocial[]
): Promise<void> {
  const sql = getSql()
  await sql`
    update blog_editors set socials = ${JSON.stringify(socials)}::jsonb
    where id = ${editorId}
  `
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export async function storeLoginToken(
  editorId: number,
  tokenHash: string
): Promise<boolean> {
  const sql = getSql()
  const [recent] = (await sql`
    select count(*)::int as total from blog_login_tokens
    where editor_id = ${editorId} and created_at > now() - interval '15 minutes'
  `) as { total: number }[]

  if (recent.total >= 5) return false

  await sql`
    insert into blog_login_tokens (token_hash, editor_id, expires_at)
    values (${tokenHash}, ${editorId}, now() + interval '15 minutes')
  `
  return true
}

export async function consumeLoginToken(
  tokenHash: string
): Promise<Editor | null> {
  const sql = getSql()
  const rows = (await sql`
    update blog_login_tokens set used_at = now()
    where token_hash = ${tokenHash} and used_at is null and expires_at > now()
    returning editor_id::int as editor_id
  `) as { editor_id: number }[]

  return rows[0] ? getEditorById(rows[0].editor_id) : null
}

type CommentRow = {
  id: number
  post_id: number
  parent_id: number | null
  author_name: string
  body: string
  status: CommentStatus
  created_at: Date | string
}

function toComment(row: CommentRow): BlogComment {
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_id,
    authorName: row.author_name,
    body: row.body,
    status: row.status,
    createdAt: iso(row.created_at),
    replies: [],
  }
}

export async function listApprovedComments(
  postId: number
): Promise<BlogComment[]> {
  if (!configured()) return []

  const sql = getSql()
  const rows = (await sql`
    select id::int as id, post_id::int as post_id, parent_id::int as parent_id,
      author_name, body, status, created_at
    from blog_comments
    where post_id = ${postId} and status = 'approved'
    order by created_at asc
  `) as CommentRow[]

  const byId = new Map<number, BlogComment>()
  const top: BlogComment[] = []
  for (const row of rows) byId.set(row.id, toComment(row))
  for (const comment of byId.values()) {
    const parent =
      comment.parentId === null ? undefined : byId.get(comment.parentId)
    if (parent) parent.replies.push(comment)
    else top.push(comment)
  }
  return top
}

export async function createComment(input: {
  postId: number
  parentId: number | null
  authorName: string
  body: string
  fingerprint: string
}): Promise<{ id: number; postSlug: string } | null> {
  if (!configured()) return null

  const sql = getSql()
  const posts = (await sql`
    select slug from blog_posts where id = ${input.postId} and status = 'published'
  `) as { slug: string }[]
  if (!posts[0]) return null

  if (input.parentId !== null) {
    const parents = (await sql`
      select id from blog_comments
      where id = ${input.parentId} and post_id = ${input.postId}
        and parent_id is null and status = 'approved'
    `) as { id: number }[]
    if (!parents[0]) return null
  }

  const rows = (await sql`
    insert into blog_comments (post_id, parent_id, author_name, body, fingerprint)
    values (${input.postId}, ${input.parentId}, ${input.authorName}, ${input.body}, ${input.fingerprint})
    returning id::int as id
  `) as { id: number }[]

  return rows[0] ? { id: rows[0].id, postSlug: posts[0].slug } : null
}

export async function listPendingComments(): Promise<AdminCommentRow[]> {
  if (!configured()) return []

  const sql = getSql()
  const rows = (await sql`
    select c.id::int as id, c.post_id::int as post_id,
      c.parent_id::int as parent_id, c.author_name, c.body, c.status,
      c.created_at, p.slug as post_slug, p.title as post_title
    from blog_comments c
    join blog_posts p on p.id = c.post_id
    where c.status = 'pending'
    order by c.created_at asc
  `) as (CommentRow & { post_slug: string; post_title: string })[]

  return rows.map((row) => ({
    ...toComment(row),
    postSlug: row.post_slug,
    postTitle: row.post_title,
  }))
}

export async function countPendingComments(): Promise<number> {
  if (!configured()) return 0

  const sql = getSql()
  const rows = (await sql`
    select count(*)::int as total from blog_comments where status = 'pending'
  `) as { total: number }[]
  return rows[0]?.total ?? 0
}

export async function moderateComment(
  id: number,
  status: Extract<CommentStatus, "approved" | "rejected">
): Promise<string | null> {
  if (!configured()) return null

  const sql = getSql()
  const rows = (await sql`
    update blog_comments set status = ${status} where id = ${id}
    returning post_id::int as post_id
  `) as { post_id: number }[]
  if (!rows[0]) return null

  const posts = (await sql`
    select slug from blog_posts where id = ${rows[0].post_id}
  `) as { slug: string }[]
  return posts[0]?.slug ?? null
}

export async function deleteComment(id: number): Promise<string | null> {
  if (!configured()) return null

  const sql = getSql()
  const rows = (await sql`
    delete from blog_comments where id = ${id}
    returning post_id::int as post_id
  `) as { post_id: number }[]
  if (!rows[0]) return null

  const posts = (await sql`
    select slug from blog_posts where id = ${rows[0].post_id}
  `) as { slug: string }[]
  return posts[0]?.slug ?? null
}

export async function listRecentApprovedComments(
  limit = 20
): Promise<AdminCommentRow[]> {
  if (!configured()) return []

  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(1, Math.floor(limit)), 100)
    : 20
  const sql = getSql()
  const rows = (await sql`
    select c.id::int as id, c.post_id::int as post_id,
      c.parent_id::int as parent_id, c.author_name, c.body, c.status,
      c.created_at, p.slug as post_slug, p.title as post_title
    from blog_comments c
    join blog_posts p on p.id = c.post_id
    where c.status = 'approved'
    order by c.created_at desc
    limit ${safeLimit}
  `) as (CommentRow & { post_slug: string; post_title: string })[]

  return rows.map((row) => ({
    ...toComment(row),
    postSlug: row.post_slug,
    postTitle: row.post_title,
  }))
}

export async function getPostBoostCount(postId: number): Promise<number> {
  if (!configured()) return 0

  const sql = getSql()
  const rows = (await sql`
    select count(*)::int as total from blog_signals
    where post_id = ${postId} and comment_id is null
  `) as { total: number }[]
  return rows[0]?.total ?? 0
}

export async function getCommentBoostCounts(
  postId: number
): Promise<Record<number, number>> {
  if (!configured()) return {}

  const sql = getSql()
  const rows = (await sql`
    select comment_id::int as comment_id, count(*)::int as total
    from blog_signals
    where post_id = ${postId} and comment_id is not null
    group by comment_id
  `) as { comment_id: number; total: number }[]

  const counts: Record<number, number> = {}
  for (const row of rows) counts[row.comment_id] = row.total
  return counts
}

export async function hasBoosted(
  postId: number,
  commentId: number | null,
  who: Who | null
): Promise<boolean> {
  if (!configured() || !who) return false

  const sql = getSql()
  const mine = `${escapeLike(who.prefix)}%`
  const rows =
    commentId === null
      ? ((await sql`
          select 1 as one from blog_signals
          where post_id = ${postId} and comment_id is null
            and (fingerprint like ${mine} or fingerprint = ${who.legacy})
          limit 1
        `) as { one: number }[])
      : ((await sql`
          select 1 as one from blog_signals
          where comment_id = ${commentId}
            and (fingerprint like ${mine} or fingerprint = ${who.legacy})
          limit 1
        `) as { one: number }[])
  return rows.length > 0
}

export async function addBoost(input: {
  postId: number
  commentId: number | null
  who: Who
}): Promise<{ inserted: boolean; postSlug: string } | null> {
  if (!configured()) return null

  const sql = getSql()
  const posts = (await sql`
    select slug from blog_posts where id = ${input.postId} and status = 'published'
  `) as { slug: string }[]
  if (!posts[0]) return null

  if (input.commentId !== null) {
    const comments = (await sql`
      select id from blog_comments
      where id = ${input.commentId} and post_id = ${input.postId}
        and status = 'approved'
    `) as { id: number }[]
    if (!comments[0]) return null
  }

  // One boost per address, however many cookies it brings.
  if (await hasBoosted(input.postId, input.commentId, input.who)) {
    return { inserted: false, postSlug: posts[0].slug }
  }

  const rows = (await sql`
    insert into blog_signals (post_id, comment_id, fingerprint)
    values (${input.postId}, ${input.commentId}, ${input.who.id})
    on conflict do nothing
    returning id::int as id
  `) as { id: number }[]

  return { inserted: rows.length > 0, postSlug: posts[0].slug }
}

export async function listMyBoostedCommentIds(
  postId: number,
  who: Who | null
): Promise<number[]> {
  if (!configured() || !who) return []

  const sql = getSql()
  const mine = `${escapeLike(who.prefix)}%`
  const rows = (await sql`
    select comment_id::int as comment_id from blog_signals
    where post_id = ${postId} and comment_id is not null
      and (fingerprint like ${mine} or fingerprint = ${who.legacy})
  `) as { comment_id: number }[]
  return rows.map((row) => row.comment_id)
}

/** Escapes LIKE wildcards so a prefix matches literally. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&")
}

/**
 * A window count, not a stopwatch: rate limits live in the database so
 * they survive across serverless invocations. They count by the caller's
 * address (the start of the stored fingerprint), so clearing or inventing
 * the cookie does not reset them. The same shape as the login-token cap in
 * storeLoginToken.
 */
export async function commentRateCount(
  who: Who,
  windowMs: number
): Promise<number> {
  if (!configured()) return 0

  const sql = getSql()
  const mine = `${escapeLike(who.prefix)}%`
  const rows = (await sql`
    select count(*)::int as total from blog_comments
    where (fingerprint like ${mine} or fingerprint = ${who.legacy})
      and created_at > now() - make_interval(secs => ${windowMs / 1000})
  `) as { total: number }[]
  return rows[0]?.total ?? 0
}

export async function boostRateCount(
  who: Who,
  windowMs: number
): Promise<number> {
  if (!configured()) return 0

  const sql = getSql()
  const mine = `${escapeLike(who.prefix)}%`
  const rows = (await sql`
    select count(*)::int as total from blog_signals
    where (fingerprint like ${mine} or fingerprint = ${who.legacy})
      and created_at > now() - make_interval(secs => ${windowMs / 1000})
  `) as { total: number }[]
  return rows[0]?.total ?? 0
}

const ADMIN_SORTS: Record<AdminPostFilter["sort"], string> = {
  updated: "p.updated_at desc, p.id desc",
  published: "p.published_at desc nulls last, p.id desc",
  title: "lower(p.title) asc, p.id asc",
  boosts: "boosts desc, p.updated_at desc",
}

type AdminPostSqlRow = {
  id: number
  slug: string
  title: string
  status: PostStatus
  updated_at: Date | string
  published_at: Date | string | null
  tags: string[] | null
  author_name: string
  boosts: number
  comments: number
}

/** The admin's posts table: filtered by status and a search over title,
 *  slug and tags, sorted, one page at a time, with boosts and comments
 *  counted in the same query. */
export async function listAdminPosts(
  filter: AdminPostFilter,
  page: number,
  pageSize: number
): Promise<Paged<AdminPostRow>> {
  if (!configured()) return { items: [], total: 0 }
  const params: unknown[] = []
  const where: string[] = []
  if (filter.status !== "all") {
    params.push(filter.status)
    where.push(`p.status = $${params.length}`)
  }
  const needle = filter.q.trim().slice(0, 80)
  if (needle) {
    params.push(`%${needle.replace(/[\\%_]/g, "\\$&")}%`)
    const at = `$${params.length}`
    where.push(
      `(p.title ilike ${at} or p.slug ilike ${at} or array_to_string(p.tags, ' ') ilike ${at})`
    )
  }
  const clause = where.length ? `where ${where.join(" and ")}` : ""
  const size = Math.min(Math.max(1, Math.floor(pageSize)), 100)
  const offset = (Math.max(1, Math.floor(page)) - 1) * size
  const sql = getSql()
  const [rows, counts] = await Promise.all([
    sql.query(
      `select p.id::int as id, p.slug, p.title, p.status, p.updated_at,
         p.published_at, p.tags, e.name as author_name,
         (select count(*)::int from blog_signals s
            where s.post_id = p.id and s.comment_id is null) as boosts,
         (select count(*)::int from blog_comments c
            where c.post_id = p.id and c.status = 'approved') as comments
       from blog_posts p join blog_editors e on e.id = p.author_id
       ${clause}
       order by ${ADMIN_SORTS[filter.sort] ?? ADMIN_SORTS.updated}
       limit ${size} offset ${offset}`,
      params
    ) as unknown as Promise<AdminPostSqlRow[]>,
    sql.query(
      `select count(*)::int as total from blog_posts p ${clause}`,
      params
    ) as unknown as Promise<{ total: number }[]>,
  ])
  return {
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      status: row.status,
      updatedAt: iso(row.updated_at),
      publishedAt: row.published_at ? iso(row.published_at) : null,
      authorName: row.author_name,
      tags: row.tags ?? [],
      boosts: row.boosts,
      comments: row.comments,
    })),
    total: counts[0]?.total ?? 0,
  }
}

export async function adminStats(): Promise<AdminStats> {
  if (!configured()) {
    return {
      posts: 0,
      published: 0,
      drafts: 0,
      pendingComments: 0,
      comments: 0,
      boosts: 0,
    }
  }
  const sql = getSql()
  const rows = (await sql`
    select
      (select count(*)::int from blog_posts) as posts,
      (select count(*)::int from blog_posts where status = 'published') as published,
      (select count(*)::int from blog_posts where status = 'draft') as drafts,
      (select count(*)::int from blog_comments where status = 'pending') as pending,
      (select count(*)::int from blog_comments where status = 'approved') as comments,
      (select count(*)::int from blog_signals where comment_id is null) as boosts
  `) as {
    posts: number
    published: number
    drafts: number
    pending: number
    comments: number
    boosts: number
  }[]
  const row = rows[0]
  return {
    posts: row?.posts ?? 0,
    published: row?.published ?? 0,
    drafts: row?.drafts ?? 0,
    pendingComments: row?.pending ?? 0,
    comments: row?.comments ?? 0,
    boosts: row?.boosts ?? 0,
  }
}

/** Publish or unpublish several posts at once. A post published for the
 *  first time gets its date; one published before keeps it. */
export async function setPostsStatus(
  ids: number[],
  status: PostStatus
): Promise<string[]> {
  if (!configured() || ids.length === 0) return []
  const rows = (await getSql().query(
    `update blog_posts set status = $1,
       published_at = case when $1 = 'published'
         then coalesce(published_at, now()) else published_at end
     where id = any($2::bigint[]) returning slug`,
    [status, ids]
  )) as unknown as { slug: string }[]
  return rows.map((row) => row.slug)
}

export async function removePosts(ids: number[]): Promise<string[]> {
  if (!configured() || ids.length === 0) return []
  const rows = (await getSql().query(
    `delete from blog_posts where id = any($1::bigint[]) returning slug`,
    [ids]
  )) as unknown as { slug: string }[]
  return rows.map((row) => row.slug)
}
