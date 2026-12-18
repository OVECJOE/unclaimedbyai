"use client"

import Link from "next/link"
import { useSignedIn } from "@/hooks/use-signed-in"

/** A link that reads one way to a visitor and another to someone signed in,
 *  on a page that is the same file for both. */
export default function AccountLink({
  visitor,
  account,
  ...props
}: {
  visitor: { href: string; label: string }
  account: { href: string; label: string }
} & Omit<React.ComponentProps<typeof Link>, "href" | "children">) {
  const shown = useSignedIn() ? account : visitor
  return (
    <Link {...props} href={shown.href}>
      {shown.label}
    </Link>
  )
}
