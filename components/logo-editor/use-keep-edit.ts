"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { saveLogoEdit } from "@/lib/api"
import { saveEdit } from "@/lib/logo-edit"
import type { Design } from "@/lib/wordmark"

/** Keeps a logo edit. A name with an owner saves it on the server, so it
 *  follows the person to other devices and shared sheets, and the copy in this
 *  browser is dropped so an old one never hides a newer edit. Anyone else
 *  keeps it in this browser. */
export function useKeepEdit(name: string, nameId?: number) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  async function keep(design: Design | null) {
    setSaving(true)
    try {
      if (nameId) {
        try {
          await saveLogoEdit(nameId, design)
          saveEdit(name, null)
          router.refresh()
          return
        } catch {
          // Not an owner here (a visitor with no session): keep it local.
        }
      }
      saveEdit(name, design)
    } finally {
      setSaving(false)
    }
  }

  return { saving, keep }
}
