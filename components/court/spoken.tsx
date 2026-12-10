"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import type { Rival } from "@/lib/court"
import { cn } from "@/lib/utils"

/**
 * What the court says, drawn as the markdown it was written in, with
 * every rival it names linked to that rival's own site. The judge and the
 * prosecutor speak about real companies; a reader who has never heard of
 * one should be a tap away from finding out who it is, not pasting a name
 * into another tab.
 *
 * The court writes a small slice of markdown: paragraphs, lists, bold,
 * italics, code and links. A small reader for exactly that keeps a full
 * markdown parser out of the page, so it loads and updates fast. Nothing
 * is ever injected as HTML, only http and https links are kept, and a link
 * the model wrote itself is never linked again.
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

type Pattern = { named: Rival[]; regex: RegExp }

/** A pattern for every rival name that has somewhere to link to. Longest
 *  first, so "Local Roots" wins over a rival called "Local". */
function patternFor(rivals: Rival[]): Pattern | null {
  const named = rivals
    .filter((rival) => rival.name.trim().length >= 3 && safe(rival.url))
    .sort((a, b) => b.name.length - a.name.length)
  if (named.length === 0) return null
  const names = named.map((rival) => escape(rival.name.trim())).join("|")
  return {
    named,
    regex: new RegExp(`(?<![\\p{L}\\p{N}])(${names})(?![\\p{L}\\p{N}])`, "giu"),
  }
}

function A({ href, children }: { href: string; children: ReactNode }) {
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

/** Plain words, with each rival the court names turned into a link. */
function Words({ text, pattern }: { text: string; pattern: Pattern | null }) {
  if (!pattern) return <>{text}</>
  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(pattern.regex)) {
    const at = match.index ?? 0
    const rival = pattern.named.find(
      (one) => one.name.trim().toLowerCase() === match[0].toLowerCase()
    )
    const href = rival ? safe(rival.url) : null
    if (!href) continue
    if (at > last) parts.push(text.slice(last, at))
    parts.push(
      <A key={`${at}-${match[0]}`} href={href}>
        {match[0]}
      </A>
    )
    last = at + match[0].length
  }
  if (last === 0) return <>{text}</>
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

// A link's address may itself hold a pair of brackets, as many wiki pages do.
export const INLINE =
  /(\*\*[^*]+\*\*|\[[^\]\n]+\]\((?:[^()\s]|\([^()\s]*\))+\)|`[^`\n]+`|\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_)/

function Inline({
  text,
  pattern,
  linked = false,
}: {
  text: string
  pattern: Pattern | null
  linked?: boolean
}) {
  const pieces = text.split(INLINE)
  return (
    <>
      {pieces.map((piece, index) => {
        if (index % 2 === 0)
          return (
            <Words key={index} text={piece} pattern={linked ? null : pattern} />
          )
        if (piece.startsWith("**"))
          return (
            <strong key={index}>
              <Inline
                text={piece.slice(2, -2)}
                pattern={pattern}
                linked={linked}
              />
            </strong>
          )
        if (piece.startsWith("`"))
          return (
            <code key={index} className="bg-muted px-1 font-mono text-[0.85em]">
              {piece.slice(1, -1)}
            </code>
          )
        if (piece.startsWith("[")) {
          const close = piece.indexOf("](")
          const href = safe(piece.slice(close + 2, -1))
          const label = (
            <Inline text={piece.slice(1, close)} pattern={pattern} linked />
          )
          return href ? (
            <A key={index} href={href}>
              {label}
            </A>
          ) : (
            <span key={index}>{label}</span>
          )
        }
        return (
          <em key={index}>
            <Inline
              text={piece.slice(1, -1)}
              pattern={pattern}
              linked={linked}
            />
          </em>
        )
      })}
    </>
  )
}

type Block =
  { kind: "p"; text: string } | { kind: "ul" | "ol"; items: string[] }

const BULLET = /^\s*[-*]\s+(.*)$/
const NUMBER = /^\s*\d+[.)]\s+(.*)$/

/** Lines into paragraphs and lists. A blank line ends a paragraph; a run of
 *  bullet or numbered lines is one list. */
function blocks(text: string): Block[] {
  const out: Block[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) out.push({ kind: "p", text: paragraph.join(" ") })
    paragraph = []
  }
  for (const line of text.split(/\r?\n/)) {
    const bullet = BULLET.exec(line)
    const number = NUMBER.exec(line)
    const item = bullet ?? number
    if (item) {
      flush()
      const kind = bullet ? "ul" : "ol"
      const prior = out.at(-1)
      if (prior && prior.kind === kind) prior.items.push(item[1])
      else out.push({ kind, items: [item[1]] })
    } else if (line.trim() === "") {
      flush()
    } else {
      paragraph.push(line.trim())
    }
  }
  flush()
  return out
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
  const pattern = useMemo(() => patternFor(rivals), [rivals])
  const parts = useMemo(() => blocks(text), [text])
  return (
    <div className={cn("space-y-3 break-words", className)}>
      {parts.map((part, index) =>
        part.kind === "p" ? (
          <p key={index}>
            <Inline text={part.text} pattern={pattern} />
          </p>
        ) : (
          <ul
            key={index}
            className={cn(
              "space-y-1 ps-5",
              part.kind === "ol" ? "list-decimal" : "list-disc"
            )}
          >
            {part.items.map((item, at) => (
              <li key={at}>
                <Inline text={item} pattern={pattern} />
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}
