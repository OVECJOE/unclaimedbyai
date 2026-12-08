"use client"

// Work through the comment queue from the keyboard: J and K step between
// comments, A approves the one in focus and R rejects it. Deleting stays a
// click, because it cannot be undone.
import { useEffect } from "react"

export default function ModerationKeys() {
  useEffect(() => {
    function cards(): HTMLElement[] {
      return [...document.querySelectorAll<HTMLElement>("[data-comment-card]")]
    }
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        /input|textarea|select/i.test(target.tagName) ||
        target.isContentEditable
      ) {
        return
      }
      const list = cards()
      const at = list.findIndex((card) => card.contains(document.activeElement))
      const key = event.key.toLowerCase()
      if (key === "j" || key === "k") {
        event.preventDefault()
        const next =
          list[
            Math.min(Math.max(at + (key === "j" ? 1 : -1), 0), list.length - 1)
          ]
        next?.focus()
        next?.scrollIntoView({ block: "center", behavior: "smooth" })
      }
      if ((key === "a" || key === "r") && at >= 0) {
        event.preventDefault()
        const button = list[at].querySelector<HTMLButtonElement>(
          `[data-act="${key === "a" ? "approve" : "reject"}"]`
        )
        if (button && !button.disabled) {
          // The card goes when it is moderated: hand focus to the next one.
          const next = list[at + 1] ?? list[at - 1]
          button.click()
          window.setTimeout(() => next?.focus(), 400)
        }
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])
  return null
}
