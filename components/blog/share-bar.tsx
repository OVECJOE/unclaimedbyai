"use client"

// Share an article: copy the link, post it to X or LinkedIn, or hand it to
// the phone's own share sheet when there is one.
import { useSyncExternalStore } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

function openShare(url: string) {
  window.open(url, "_blank", "noopener,noreferrer,width=600,height=640")
}

export default function ShareBar({
  url,
  title,
}: {
  url: string
  title: string
}) {
  // The server cannot know about the share sheet; the client says so.
  const native = useSyncExternalStore(
    () => () => {},
    () => typeof navigator.share === "function",
    () => false
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copied.")
    } catch {
      toast.error("Could not copy. Select the address bar instead.")
    }
  }

  const encoded = encodeURIComponent(url)
  const text = encodeURIComponent(title)
  return (
    <div
      role="group"
      aria-label="Share this article"
      className="flex flex-wrap items-center gap-2 sm:justify-center"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void copy()}
      >
        Copy link
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          openShare(
            `https://twitter.com/intent/tweet?text=${text}&url=${encoded}`
          )
        }
      >
        Post on X
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          openShare(
            `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`
          )
        }
      >
        LinkedIn
      </Button>
      {native ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void navigator.share({ title, url }).catch(() => {})}
        >
          More
        </Button>
      ) : null}
    </div>
  )
}
