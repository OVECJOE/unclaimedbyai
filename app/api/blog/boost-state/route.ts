import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { cleanCookie, whoFrom } from "@/lib/blog/fingerprint"
import {
  getCommentBoostCounts,
  getPostBoostCount,
  hasBoosted,
  listMyBoostedCommentIds,
} from "@/lib/blog/store"

export async function GET(request: Request) {
  const postId = Number.parseInt(
    new URL(request.url).searchParams.get("postId") ?? "",
    10
  )
  if (!Number.isInteger(postId)) {
    return NextResponse.json({ error: "Invalid post" }, { status: 400 })
  }

  const cookie = cleanCookie((await cookies()).get("bid")?.value)
  const who = cookie ? whoFrom(request.headers, cookie) : null
  const [count, counts, postBoosted, boostedList] = await Promise.all([
    getPostBoostCount(postId),
    getCommentBoostCounts(postId),
    hasBoosted(postId, null, who),
    listMyBoostedCommentIds(postId, who),
  ])

  return NextResponse.json({
    post: { count },
    comments: counts,
    boosted: { post: postBoosted, comments: boostedList },
  })
}
