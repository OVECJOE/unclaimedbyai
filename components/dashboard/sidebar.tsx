"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Compass01Icon,
  Logout02Icon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import Logo from "@/components/app/logo"
import SoundToggle from "@/components/sound/sound-toggle"
import NotificationsBell from "@/components/dashboard/notifications-bell"
import { CommandMenuButton } from "@/components/dashboard/command-menu"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { accountAvatarUrl } from "@/lib/avatar"
import { useTourStore } from "@/lib/store/tour"
import { cn } from "@/lib/utils"
import type { ApiUser } from "@/lib/api"
import { signOut } from "@/lib/sign-out"
import {
  courtNavItem,
  historyNavItem,
  isActivePath,
  topNavItems,
  watchlistNavItem,
} from "@/components/dashboard/nav"
import NewBadge from "@/components/dashboard/new-badge"

export function UserAvatar({ user }: { user?: ApiUser | null }) {
  const src = user ? accountAvatarUrl(user) : null
  const initial = (user?.full_name || user?.email || "?")
    .trim()
    .charAt(0)
    .toUpperCase()
  return (
    // Square overrides: the house style is flat and bordered, never
    // rounded. Avatar handles the image-failed fallback itself.
    <Avatar className="size-8 shrink-0 rounded-none border after:rounded-none">
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback className="rounded-none bg-primary/10 text-xs font-semibold text-primary">
        {initial}
      </AvatarFallback>
    </Avatar>
  )
}

function linkClass(active: boolean): string {
  return cn(
    "flex items-center gap-3 px-4 py-2 text-sm transition-colors",
    active
      ? "bg-primary/10 font-medium text-primary"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  )
}

/**
 * The desktop shell: one persistent rail, so the dashboard stops paying
 * for a header on every page.
 */
export default function DashboardSidebar({ user }: { user?: ApiUser | null }) {
  const pathname = usePathname()
  const [signingOut, setSigningOut] = useState(false)
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-background md:flex">
      <div className="flex items-center justify-between border-b px-4 py-5">
        <Logo className="h-7 w-auto" href="/dashboard" />
        <div className="flex items-center">
          <NotificationsBell />
          <SoundToggle />
        </div>
      </div>

      <div className="px-4 pt-4">
        <CommandMenuButton />
      </div>

      <nav
        aria-label="Primary"
        className="flex-1 space-y-2 overflow-y-auto py-4"
      >
        <Link
          href="/dashboard"
          aria-current={
            isActivePath(pathname, "/dashboard") ? "page" : undefined
          }
          className={linkClass(isActivePath(pathname, "/dashboard"))}
        >
          <HugeiconsIcon icon={topNavItems[0].icon} className="size-4" />
          Home
        </Link>

        {[courtNavItem, historyNavItem, watchlistNavItem].map((item) => (
          <Link
            key={item.href}
            data-tour={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
            href={item.href}
            aria-current={
              isActivePath(pathname, item.href) ? "page" : undefined
            }
            className={linkClass(isActivePath(pathname, item.href))}
          >
            <HugeiconsIcon icon={item.icon} className="size-4" />
            {item.label}
            {item.href === courtNavItem.href ? (
              <NewBadge href={item.href} className="ml-auto" />
            ) : null}
          </Link>
        ))}

        {topNavItems.slice(1).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={
              isActivePath(pathname, item.href) ? "page" : undefined
            }
            className={linkClass(isActivePath(pathname, item.href))}
          >
            <HugeiconsIcon icon={item.icon} className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Home and Billing show the balance themselves. */}
      {user &&
      pathname !== "/dashboard" &&
      pathname !== "/dashboard/billing" ? (
        <Link
          href="/dashboard/billing"
          className="mx-4 mb-4 block border p-3 transition-colors hover:border-primary/50"
        >
          <p className="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
            Your balance
          </p>
          <div className="mt-2 space-y-1 text-sm">
            <p className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">Credits</span>
              <span className="font-semibold">{user.credits}</span>
            </p>
            <p className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">Searches left</span>
              <span className="font-semibold">{user.searches_left}</span>
            </p>
          </div>
        </Link>
      ) : null}

      <div className="border-t px-4 py-4">
        <div className="mb-2 flex items-center gap-3">
          <UserAvatar user={user} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm">
              {user?.full_name || user?.email.split("@")[0]}
            </span>
            <span className="block truncate text-xs text-muted-foreground lowercase">
              {user?.email ?? "not signed in"}
            </span>
          </span>
        </div>
        {user ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 w-full justify-start gap-2 px-2"
              onClick={() => useTourStore.getState().start()}
            >
              <HugeiconsIcon icon={Compass01Icon} className="size-4" />
              Take the tour
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={signingOut}
              className="mt-1 w-full justify-start gap-2 px-2"
              onClick={() => {
                setSigningOut(true)
                void signOut().finally(() => setSigningOut(false))
              }}
            >
              <HugeiconsIcon icon={Logout02Icon} className="size-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" className="mt-2 w-full" asChild>
            <Link href="/auth">
              <HugeiconsIcon icon={UserIcon} className="size-4" />
              Sign in
            </Link>
          </Button>
        )}
      </div>
    </aside>
  )
}
