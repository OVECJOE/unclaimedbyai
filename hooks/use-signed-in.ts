"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { getMe, type ApiUser } from "@/lib/api"

// Several parts of one page ask this at once; they share one request. It is
// asked again after a few seconds, so signing in or out shows on the next
// page opened.
const FRESH_MS = 5000
let asked: { at: number; answer: Promise<ApiUser | null> } | null = null

/** The account open in this browser, or null for a visitor. */
export function currentUser(): Promise<ApiUser | null> {
  if (!asked || Date.now() - asked.at > FRESH_MS) {
    asked = {
      at: Date.now(),
      answer: getMe(5000).catch(() => null),
    }
  }
  return asked.answer
}

/** Whether this visitor has an account open. False until the answer comes,
 *  so a page can be the same file for everyone and change after it loads. */
export function useSignedIn(): boolean {
  const pathname = usePathname()
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    let live = true
    void currentUser().then((user) => live && setSignedIn(user !== null))
    return () => {
      live = false
    }
  }, [pathname])
  return signedIn
}
