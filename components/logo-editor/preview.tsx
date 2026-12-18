"use client"

import { Download01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { downloadPng } from "@/components/logo-editor/download"
import { Drawing } from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { getMe } from "@/lib/api"
import { compose, type Logo } from "@/lib/wordmark"

/** The logo as it is now: the lockup, on the other background, and as an icon,
 *  with a PNG of each for someone with an account. */
export default function Preview({ name, full }: { name: string; full: Logo }) {
  // Logo files download with an account only.
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    let live = true
    getMe(5000)
      .then(() => live && setSignedIn(true))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])
  const wide = useMemo(() => compose(full, "wide", 2.2), [full])
  const reversed = useMemo(() => compose(full, "reversed", 1.6), [full])
  const icon = useMemo(() => compose(full, "icon", 1), [full])
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return (
    <div className="space-y-2 lg:sticky lg:top-0 lg:self-start">
      <Drawing drawing={wide} label={`${name} as a logo`} className="border" />
      <div className="grid grid-cols-2 gap-2">
        <Drawing
          drawing={reversed}
          label={`${name} on the other background`}
          className="border"
        />
        <div className="flex items-center justify-center border bg-muted">
          <Drawing
            drawing={icon}
            label={`${name} as an icon`}
            className="w-3/5"
          />
        </div>
      </div>
      {signedIn ? (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadPng(wide, 1600, `${slug}-logo.png`)}
          >
            <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
            Logo PNG
          </Button>
          <Button
            variant="outline"
            onClick={() => void downloadPng(icon, 512, `${slug}-icon.png`)}
          >
            <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
            Icon PNG
          </Button>
        </div>
      ) : (
        <Button asChild variant="outline" className="w-full">
          <Link href="/auth">Sign up free to download the logo</Link>
        </Button>
      )}
    </div>
  )
}
