"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import Logo from "@/components/app/logo"
import { HugeiconsIcon } from "@hugeicons/react"
import { Menu09Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import SoundToggle from "@/components/sound/sound-toggle"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet"
import { getMe } from "@/lib/api"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/product", label: "How it works" },
  { href: "/brand-pack", label: "Brand pack" },
  { href: "/court/docket", label: "Docket" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
]

export default function AppHeader() {
  const pathname = usePathname()
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    let cancelled = false
    getMe(5000).then(
      () => !cancelled && setSignedIn(true),
      () => !cancelled && setSignedIn(false)
    )
    return () => {
      cancelled = true
    }
  }, [pathname])
  const account = signedIn
    ? { href: "/dashboard", label: "Dashboard" }
    : { href: "/auth", label: "Sign in" }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4">
        <Logo />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm md:flex"
        >
          {navLinks.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-muted-foreground transition-colors hover:text-primary",
                  "after:absolute after:-bottom-px after:left-0 after:h-[1.5px] after:bg-primary after:transition-all after:content-['']",
                  active
                    ? "font-medium text-primary after:w-full"
                    : "after:w-0 hover:after:w-full"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <SoundToggle />
          <Button asChild variant="ghost">
            <Link href={account.href}>{account.label}</Link>
          </Button>
          <FocusPrompterButton size="default">
            Name it, free
          </FocusPrompterButton>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Open menu"
              className="p-1 md:hidden"
            >
              <HugeiconsIcon icon={Menu09Icon} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex h-full flex-col">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <nav
              aria-label="Mobile"
              className="mt-8 flex flex-1 flex-col gap-4 px-4"
            >
              {navLinks.map((link) => {
                const active = pathname === link.href
                return (
                  <SheetClose key={link.href} asChild>
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "min-h-11 py-2 text-base transition-colors hover:text-primary",
                        active
                          ? "font-medium text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                )
              })}
              <SheetClose asChild>
                <FocusPrompterButton size="default" className="mt-4">
                  Name it, free
                </FocusPrompterButton>
              </SheetClose>
              <SheetClose asChild>
                <Button variant="outline" asChild>
                  <Link href={account.href}>{account.label}</Link>
                </Button>
              </SheetClose>
              <div className="mt-auto flex items-center justify-between border-t pt-4">
                <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  Sound
                </span>
                <SoundToggle />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
