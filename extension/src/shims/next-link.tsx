import type { AnchorHTMLAttributes } from "react"
import { navigate } from "../router"

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  as?: string
  scroll?: boolean
  prefetch?: boolean
}

/**
 * next/link for the panel, aliased in vite.config.ts so the site's
 * components work unchanged. A site path goes through the panel's router;
 * a full address opens as any link would.
 */
// Next's own props are named so they do not reach the anchor.
/* eslint-disable @typescript-eslint/no-unused-vars */
export default function Link({
  href,
  onClick,
  as: _as,
  scroll: _scroll,
  prefetch: _prefetch,
  ...rest
}: LinkProps) {
  const local = href.startsWith("/") && !href.startsWith("//")
  return (
    <a
      {...rest}
      href={local ? `${process.env.EXT_SITE_ORIGIN}${href}` : href}
      onClick={(event) => {
        onClick?.(event)
        if (!local || event.defaultPrevented) return
        event.preventDefault()
        navigate(href)
      }}
    />
  )
}
