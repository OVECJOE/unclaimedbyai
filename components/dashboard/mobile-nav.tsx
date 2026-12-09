"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import {
  courtNavItem,
  historyNavItem,
  isActivePath,
  topNavItems,
  watchlistNavItem,
} from "@/components/dashboard/nav"
import NewBadge from "@/components/dashboard/new-badge"

/**
 * The phone shell: a fixed bottom bar, four destinations, thumb reach.
 * Billing is not a destination; it sits in the avatar menu with Account.
 */
export default function MobileNav() {
  const pathname = usePathname()
  const items = [topNavItems[0], courtNavItem, historyNavItem, watchlistNavItem]

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      {items.map((item) => {
        const active = isActivePath(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 text-[0.625rem] font-medium tracking-wide uppercase transition-colors",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <span className="relative">
              <HugeiconsIcon icon={item.icon} className="size-5" />
              {item.href === courtNavItem.href ? (
                <NewBadge
                  href={item.href}
                  className="absolute -top-1.5 left-full -ml-1.5"
                />
              ) : null}
            </span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
