// The court's buttons: the product's own Button, given the depth of the room.
// The face is the button; its underside and right flank are drawn beside it,
// and pressing it pushes the block in.
import type { ComponentProps } from "react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"

const BLOCK = [
  "relative border-0 bg-linear-to-b from-[color-mix(in_oklab,var(--primary),white_14%)] to-primary [--d:8px]",
  "transition-[translate,filter] duration-100",
  // The underside.
  "before:absolute before:top-full before:left-0 before:h-(--d) before:w-full before:origin-top before:skew-x-45 before:bg-[color-mix(in_oklab,var(--primary),black_45%)]",
  // The flank.
  "after:absolute after:top-0 after:left-full after:h-full after:w-(--d) after:origin-left after:skew-y-45 after:bg-[color-mix(in_oklab,var(--primary),black_25%)]",
  "hover:brightness-110",
  "active:not-aria-[haspopup]:translate-x-1.5 active:not-aria-[haspopup]:translate-y-1.5 active:[--d:2px]",
  "disabled:opacity-100 disabled:brightness-125 disabled:saturate-50",
].join(" ")

// Over the room itself: a white face with violet depth, and a size up.
const LOUD = [
  "h-14 border-2 border-primary bg-card bg-none px-12 text-base text-primary [--d:9px] hover:bg-card",
  "before:-left-0.5 before:w-[calc(100%+4px)] before:bg-[color-mix(in_oklab,var(--primary),black_18%)] after:-top-0.5 after:left-[calc(100%+2px)] after:h-[calc(100%+4px)] after:bg-primary",
].join(" ")

export function Block({
  className,
  loud,
  ...props
}: ComponentProps<typeof Button> & { loud?: boolean }) {
  return (
    <Button
      size="lg"
      className={cn(BLOCK, loud && LOUD, className)}
      {...props}
    />
  )
}
