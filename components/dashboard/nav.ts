import {
  Clock01Icon,
  CreditCardIcon,
  GavelIcon,
  Home01Icon,
  UserIcon,
  Watch01Icon,
} from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

export type NavItem = {
  href: string
  label: string
  icon: IconSvgElement
}

export const topNavItems: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: Home01Icon },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCardIcon },
  { href: "/dashboard/account", label: "Account", icon: UserIcon },
]

export const courtNavItem: NavItem = {
  href: "/dashboard/court",
  label: "Idea Court",
  icon: GavelIcon,
}

export const historyNavItem: NavItem = {
  href: "/dashboard/history",
  label: "History",
  icon: Clock01Icon,
}

export const watchlistNavItem: NavItem = {
  href: "/dashboard/watchlist",
  label: "Watchlist",
  icon: Watch01Icon,
}

/**
 * A link is active when the pathname is inside its section. Home only
 * matches the bare /dashboard route so the section links never light it
 * up by prefix.
 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
}
