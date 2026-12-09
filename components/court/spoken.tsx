"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import type { Content, Parent, PhrasingContent, Root } from "mdast"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified } from "unified"
import type { Rival } from "@/lib/court"
import { cn } from "@/lib/utils"

/**
 * What the court says, drawn as the markdown it was written in, with
 * every rival it names linked to that rival's own site. The judge and
 * the prosecutor speak about real companies; a reader who has never
 * heard of one should be a tap away from finding out who it is, not
 * pasting a name into another tab.
 *
 * The text is parsed to a syntax tree and drawn node by node, so
 * nothing is ever injected as HTML. Only http and https links are
 * kept, and a link the model wrote itself is never linked again.
 */

const RivalsContext = createContext<Rival[]>([])

export function RivalsProvider({
  rivals,
  children,
}: {
  rivals: Rival[]
  children: ReactNode
}) {
  return (
    <RivalsContext.Provider value={rivals}>{children}</RivalsContext.Provider>
  )
}

const parser = unified().use(remarkParse).use(remarkGfm)

function safe(url: string): string | null {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : null
  } catch {
    return null
  }
}

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** A pattern for every rival name that has somewhere to link to. Longest
 *  first, so "Local Roots" wins over a rival called "Local". */
function patternFor(rivals: Rival[]) {
  const named = rivals
    .filter((rival) => rival.name.trim().length >= 3 && safe(rival.url))
    .sort((a, b) => b.name.length - a.name.length)
  if (named.length === 0) return null
  const alternatives = named.map((rival) => escape(rival.name.trim()))
  return {
    named,
    regex: new RegExp(
      `(?<![\\p{L}\\p{N}])(${alternatives.join("|")})(?![\\p{L}\\p{N}])`,
      "giu"
    ),
  }
}

type Pattern = NonNullable<ReturnType<typeof patternFor>>

function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="underline underline-offset-4 hover:text-primary"
    >
      {children}
    </a>
  )
}

function Text({ value, pattern }: { value: string; pattern: Pattern | null }) {
  if (!pattern) return <>{value}</>
  const parts: ReactNode[] = []
  let last = 0
  for (const match of value.matchAll(pattern.regex)) {
    const at = match.index ?? 0
    const rival = pattern.named.find(
      (one) => one.name.trim().toLowerCase() === match[0].toLowerCase()
    )
    const href = rival ? safe(rival.url) : null
    if (!href) continue
    if (at > last) parts.push(value.slice(last, at))
    parts.push(
      <Link key={`${at}-${match[0]}`} href={href}>
        {match[0]}
      </Link>
    )
    last = at + match[0].length
  }
  if (last === 0) return <>{value}</>
  if (last < value.length) parts.push(value.slice(last))
  return <>{parts}</>
}

function Inline({
  nodes,
  pattern,
  linked = false,
}: {
  nodes: PhrasingContent[]
  pattern: Pattern | null
  linked?: boolean
}) {
  return (
    <>
      {nodes.map((node, index) => {
        const key = index
        switch (node.type) {
          case "text":
            return (
              <Text
                key={key}
                value={node.value}
                pattern={linked ? null : pattern}
              />
            )
          case "strong":
            return (
              <strong key={key}>
                <Inline
                  nodes={node.children}
                  pattern={pattern}
                  linked={linked}
                />
              </strong>
            )
          case "emphasis":
            return (
              <em key={key}>
                <Inline
                  nodes={node.children}
                  pattern={pattern}
                  linked={linked}
                />
              </em>
            )
          case "delete":
            return (
              <del key={key}>
                <Inline
                  nodes={node.children}
                  pattern={pattern}
                  linked={linked}
                />
              </del>
            )
          case "inlineCode":
            return (
              <code key={key} className="bg-muted px-1 font-mono text-[0.85em]">
                {node.value}
              </code>
            )
          case "break":
            return <br key={key} />
          case "link": {
            const href = safe(node.url)
            const inner = (
              <Inline nodes={node.children} pattern={pattern} linked />
            )
            return href ? (
              <Link key={key} href={href}>
                {inner}
              </Link>
            ) : (
              <span key={key}>{inner}</span>
            )
          }
          case "html":
            return <span key={key}>{node.value}</span>
          default:
            return null
        }
      })}
    </>
  )
}

function Block({
  node,
  pattern,
  inline,
}: {
  node: Content
  pattern: Pattern | null
  /** Keep paragraphs as spans, for a line that sits inside a heading size. */
  inline: boolean
}) {
  switch (node.type) {
    case "paragraph":
      return inline ? (
        <Inline nodes={node.children} pattern={pattern} />
      ) : (
        <p>
          <Inline nodes={node.children} pattern={pattern} />
        </p>
      )
    case "heading":
      return (
        <p className="font-semibold">
          <Inline nodes={node.children} pattern={pattern} />
        </p>
      )
    case "list": {
      const Tag = node.ordered ? "ol" : "ul"
      return (
        <Tag
          className={cn(
            "space-y-1 ps-5",
            node.ordered ? "list-decimal" : "list-disc"
          )}
        >
          {node.children.map((item, index) => (
            <li key={index}>
              <Blocks node={item} pattern={pattern} inline />
            </li>
          ))}
        </Tag>
      )
    }
    case "blockquote":
      return (
        <blockquote className="border-s-2 ps-3 text-muted-foreground">
          <Blocks node={node} pattern={pattern} inline={false} />
        </blockquote>
      )
    case "code":
      return (
        <pre className="overflow-x-auto bg-muted p-2 font-mono text-sm whitespace-pre-wrap">
          {node.value}
        </pre>
      )
    case "thematicBreak":
      return <hr />
    default:
      return null
  }
}

function Blocks({
  node,
  pattern,
  inline,
}: {
  node: Parent
  pattern: Pattern | null
  inline: boolean
}) {
  const children = node.children as Content[]
  // A single paragraph inside a list item reads best without a wrapper.
  const only = inline && children.length === 1
  return (
    <>
      {children.map((child, index) => (
        <Block key={index} node={child} pattern={pattern} inline={only} />
      ))}
    </>
  )
}

/**
 * The court's words. Block-level markdown stacks with a small gap; pass
 * `className` to set the type size and colour around it.
 */
export default function Spoken({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const rivals = useContext(RivalsContext)
  const tree = useMemo(() => parser.parse(text) as Root, [text])
  const pattern = useMemo(() => patternFor(rivals), [rivals])
  return (
    <div className={cn("space-y-3 break-words", className)}>
      <Blocks node={tree} pattern={pattern} inline={false} />
    </div>
  )
}
