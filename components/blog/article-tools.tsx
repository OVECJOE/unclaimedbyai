"use client"

// Two small things that make a long read feel alive. Headings copy their
// own link when clicked, and a sentence you select offers to be copied or
// shared as a quote. Both work on the article body that is already on the
// page; nothing is added to the words themselves.
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

type Pick = { text: string; x: number; y: number }

export default function ArticleTools({
  bodyId,
  url,
  title,
}: {
  bodyId: string
  url: string
  title: string
}) {
  const [pick, setPick] = useState<Pick | null>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = document.getElementById(bodyId)
    if (!body) return

    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement).closest(
        "h2 a, h3 a, h4 a"
      ) as HTMLAnchorElement | null
      if (!link || !body?.contains(link)) return
      event.preventDefault()
      const hash = link.getAttribute("href") ?? ""
      history.replaceState(null, "", hash)
      link.closest("h2, h3, h4")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
      void navigator.clipboard
        .writeText(`${url}${hash}`)
        .then(() => toast.success("Link to this section copied."))
        .catch(() => undefined)
    }

    function onSelect() {
      const selection = window.getSelection()
      const text = selection?.toString().trim().replace(/\s+/g, " ") ?? ""
      if (!selection || selection.rangeCount === 0 || text.length < 12) {
        setPick(null)
        return
      }
      const range = selection.getRangeAt(0)
      if (!body?.contains(range.commonAncestorContainer)) {
        setPick(null)
        return
      }
      const box = range.getBoundingClientRect()
      setPick({
        text: text.slice(0, 280),
        x: box.left + box.width / 2,
        y: box.top,
      })
    }

    body.addEventListener("click", onClick)
    document.addEventListener("selectionchange", onSelect)
    return () => {
      body.removeEventListener("click", onClick)
      document.removeEventListener("selectionchange", onSelect)
    }
  }, [bodyId, url])

  if (!pick) return null

  const quote = `“${pick.text}”`
  return (
    <div
      ref={menu}
      role="toolbar"
      aria-label="Quote this passage"
      // Keep the selection alive while a button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      style={{
        position: "fixed",
        left: Math.min(Math.max(pick.x, 110), window.innerWidth - 110),
        top: Math.max(pick.y - 8, 56),
        transform: "translate(-50%, -100%)",
      }}
      className="z-[70] flex divide-x border bg-foreground text-background"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="rounded-none text-xs tracking-wide text-background uppercase hover:bg-primary hover:text-primary-foreground"
        onClick={() => {
          void navigator.clipboard
            .writeText(`${quote} ${title}, ${url}`)
            .then(() => toast.success("Quote copied."))
          setPick(null)
        }}
      >
        Copy quote
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="rounded-none text-xs tracking-wide text-background uppercase hover:bg-primary hover:text-primary-foreground"
        onClick={() => {
          window.open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(quote)}&url=${encodeURIComponent(url)}`,
            "_blank",
            "noopener,noreferrer,width=600,height=640"
          )
          setPick(null)
        }}
      >
        Post on X
      </Button>
    </div>
  )
}
