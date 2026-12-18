import { listPublishedPostsPage } from "@/lib/blog/store"
import { SITE_URL } from "@/lib/site"
import { nameToSlug } from "@/lib/utils"

/**
 * A curated map of the site for LLM agents, following the llmstxt.org
 * format: an H1, a blockquote summary, then H2 sections of links.
 *
 * Written as a route handler rather than a file in public/ because the
 * blog posts live in a database, so the file has to be assembled at
 * request time. Regenerated hourly, like the sitemap.
 */
export const dynamic = "force-static"
export const revalidate = 86400

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8007"

async function reportExamples(): Promise<string[]> {
  // Three recent public reports, so an agent can see the shape of the
  // artifact it is being asked about rather than only its name.
  try {
    const res = await fetch(`${API_BASE}/api/v1/searches/public-top?limit=3`, {
      next: { revalidate: 86400 },
    })
    if (!res.ok) return []
    const data = (await res.json()) as { items: { top_name: string }[] }
    return data.items
      .filter((item) => item.top_name)
      .map((item) => item.top_name)
  } catch {
    return []
  }
}

export async function GET(): Promise<Response> {
  const [blog, reports] = await Promise.all([
    listPublishedPostsPage(1, 10),
    reportExamples(),
  ])

  // A title or a name can carry a newline, which would break the markdown
  // list and stop an agent from seeing the links that follow.
  const oneLine = (value: string) => value.replace(/\s+/g, " ").trim()

  const lines: string[] = [
    "# UnclaimedbyAI",
    "",
    "> A name-checking and naming platform for founders. Generate name ideas from a brief, check one exact name across domains, social handles, apps and AI associations, poll results while they stream in, and keep a watchlist that rechecks names and emails you the moment something is claimed, and put the idea itself on trial in Idea Court: who already builds it, whether anyone has asked for it, whether there is money in it. Also in a Telegram bot and a Chrome extension. Free to start, priced in credits.",
    "",
    "The product decides whether a name is safe to build on: it scores names out of 100 across domain availability, open social handles, and, with a free account, what major AI models already associate with the name. An API exposes the same pipeline for scripts, keyed per account.",
    "",
    "## Product",
    "",
    `- [Home](${SITE_URL}/): What the product does, in one screen.`,
    `- [What you get](${SITE_URL}/product): Names from your idea, website address, username, app store and chatbot checks, logos, Idea Court, watchlist alerts.`,
    `- [Names by business](${SITE_URL}/names): Names for ten kinds of business, each with a .com that was free when the registry was last asked.`,
    `- [Brand pack](${SITE_URL}/brand-pack): Every file to launch a name, drawn from its logo: logo files, app icons and favicon, a social set, a six-page brand guide, DESIGN.md and design tokens for AI coding tools, and the dated record of the check. $25 once a name, $15 with Pro.`,
    `- [Pricing](${SITE_URL}/pricing): Free to start. Pro is $4.99 a month. Credit packs from $3.99 never expire.`,
    `- [Idea Court docket](${SITE_URL}/court/docket): Ideas the court dismissed, with the record and the verdict, published by their owners.`,
    "",
    // The worked example is a name someone has really checked. With no
    // report yet, there is no guide.
    ...(reports.length > 0
      ? [
          "## Guides",
          "",
          `- [Check one exact name](${SITE_URL}/check/${nameToSlug(
            reports[0]
          )}): A worked example of a free first check, every score with its evidence.`,
          "",
        ]
      : []),
  ]

  const exampleReports = reports.slice(1)
  if (exampleReports.length > 0) {
    lines.push("## Example reports", "")
    for (const name of exampleReports) {
      lines.push(
        `- [Report for ${oneLine(name)}](${SITE_URL}/check/${nameToSlug(
          name
        )}): A complete scored report, public by design.`
      )
    }
    lines.push("")
  }

  lines.push("## Blog", "")
  if (blog.items.length === 0) {
    lines.push(
      `- [Blog index](${SITE_URL}/blog): Writing about naming and name checking.`
    )
  } else {
    for (const post of blog.items) {
      const full = oneLine(post.excerpt)
      // Cut at a word boundary. A hard slice leaves a hyphen dangling at
      // the end, which reads as a broken word to an agent. An excerpt
      // shorter than the cap is left alone.
      const trimmed =
        full.length > 160
          ? `${full.slice(0, full.lastIndexOf(" ", 160)).trimEnd()}...`
          : full
      lines.push(
        `- [${oneLine(post.title)}](${SITE_URL}/blog/${post.slug}): ${trimmed}`
      )
    }
  }

  lines.push(
    "",
    "## Legal",
    "",
    `- [Privacy policy](${SITE_URL}/privacy): What is collected, why, and the affiliate disclosure.`,
    `- [Terms of service](${SITE_URL}/terms): Accounts, credits, and acceptable use.`,
    ""
  )

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
