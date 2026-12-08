"use client"

import { useState } from "react"
import Image from "next/image"
import { HugeiconsIcon } from "@hugeicons/react"
import { Globe02Icon } from "@hugeicons/core-free-icons"

function faviconSrc(url: string): string | null {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`
  } catch {
    return null
  }
}

export default function WebsiteFavicon({
  url,
  size = 20,
}: {
  url: string
  size?: number
}) {
  const src = faviconSrc(url)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!src || failedUrl === url) {
    return <HugeiconsIcon icon={Globe02Icon} size={size} />
  }

  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized
      onError={() => setFailedUrl(url)}
      style={{ width: size, height: size }}
      className="object-contain"
    />
  )
}
