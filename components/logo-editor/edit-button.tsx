"use client"

import { PencilEdit02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import dynamic from "next/dynamic"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { EditorTab } from "@/components/logo-editor/editor"
import type { Design } from "@/lib/wordmark"

// The editor is only fetched when someone opens it.
const LogoEditor = dynamic(() => import("@/components/logo-editor/editor"), {
  ssr: false,
})

/** An Edit button that sits on a logo or its icon and opens the editor.
 *  Anyone can use it, signed in or not. */
export default function EditLogoButton({
  name,
  design,
  nameId,
  tab = "style",
  label = "Edit logo",
  compact = false,
  className,
}: {
  name: string
  design?: Design | null
  nameId?: number
  tab?: EditorTab
  label?: string
  /** An icon-only button, for small tiles. */
  compact?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="secondary"
        size={compact ? "icon" : "sm"}
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
        className={cn("absolute shadow-md shadow-primary/20", className)}
      >
        <HugeiconsIcon
          icon={PencilEdit02Icon}
          data-icon={compact ? undefined : "inline-start"}
        />
        {compact ? null : label}
      </Button>
      {open ? (
        <LogoEditor
          name={name}
          design={design}
          nameId={nameId}
          tab={tab}
          open={open}
          onOpenChange={setOpen}
        />
      ) : null}
    </>
  )
}
