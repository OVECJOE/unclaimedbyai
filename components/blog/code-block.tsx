"use client"

// A code block with a one-click copy, in the blog's own dress: the label
// sits in the corner and says "Copied" for a moment.
import { useRef, useState, type ComponentPropsWithoutRef } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function CodeBlock({
  className,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = pre.current?.innerText ?? ""
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // A blocked clipboard leaves the text selectable; nothing to report.
    }
  }

  return (
    <div data-code className="group/code relative">
      <pre ref={pre} className={cn(className)} {...props} />
      <Button
        type="button"
        variant="outline"
        size="xs"
        onClick={() => void copy()}
        className="absolute top-2 right-2 bg-background/90 font-mono text-[0.625rem] tracking-widest uppercase opacity-0 transition-opacity group-focus-within/code:opacity-100 group-hover/code:opacity-100 max-lg:opacity-100"
        aria-label={copied ? "Copied" : "Copy this code"}
      >
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  )
}
