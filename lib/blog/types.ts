export type PostStatus = "draft" | "published"

export type SocialPlatform =
  "x" | "linkedin" | "instagram" | "github" | "website"

export type AuthorSocial = {
  platform: SocialPlatform
  url: string
}

export type Editor = {
  id: number
  email: string
  name: string
  avatarUrl: string | null
  socials: AuthorSocial[]
}

export type PostAuthor = {
  name: string
  avatarUrl: string | null
  socials: AuthorSocial[]
}

export type PostSummary = {
  id: number
  slug: string
  title: string
  excerpt: string
  coverImageUrl: string | null
  coverImageWidth: number | null
  coverImageHeight: number | null
  publishedAt: string | null
  updatedAt: string
  author: PostAuthor
  tags: string[]
  /** Whole minutes at an adult reading pace, never below one. */
  readingMinutes: number
}

export type BlogFaq = {
  question: string
  answer: string
}

export type Post = PostSummary & {
  bodyMdx: string
  status: PostStatus
  seoTitle: string | null
  seoDescription: string | null
  faqs: BlogFaq[]
}

export type AdminPostRow = {
  id: number
  slug: string
  title: string
  status: PostStatus
  updatedAt: string
  publishedAt: string | null
  authorName: string
  tags: string[]
  boosts: number
  comments: number
}

export type AdminPostFilter = {
  status: PostStatus | "all"
  q: string
  sort: "updated" | "published" | "title" | "boosts"
}

export type AdminStats = {
  posts: number
  published: number
  drafts: number
  pendingComments: number
  comments: number
  boosts: number
}

export type PostRedirect = { redirectTo: string }

export type PostInput = {
  id?: number
  slug: string
  title: string
  excerpt: string
  coverImageUrl: string | null
  coverImageWidth: number | null
  coverImageHeight: number | null
  bodyMdx: string
  status: PostStatus
  seoTitle: string | null
  seoDescription: string | null
  tags: string[]
  faqs?: BlogFaq[]
}

export type ContentIssue = {
  line?: number
  message: string
}

export type SaveResult =
  { ok: true; post: Post } | { ok: false; issues: ContentIssue[] }

export type LoginState = {
  status: "idle" | "sent" | "error"
  message?: string
}

export type SocialsFormState = {
  ok: boolean
  message: string
}

export type CommentStatus = "pending" | "approved" | "rejected"

export type BlogComment = {
  id: number
  postId: number
  parentId: number | null
  authorName: string
  body: string
  status: CommentStatus
  createdAt: string
  replies: BlogComment[]
}

export type AdminCommentRow = BlogComment & {
  postSlug: string
  postTitle: string
}

export type CommentSubmitState = {
  ok: boolean
  message: string
}

export type BoostState = {
  ok: boolean
  boosted: boolean
  inserted?: boolean
  message: string
}

export type Paged<T> = {
  items: T[]
  total: number
}
