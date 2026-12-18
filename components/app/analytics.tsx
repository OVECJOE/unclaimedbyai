"use client"

import Script from "next/script"
import { Analytics as VercelAnalytics } from "@vercel/analytics/next"
import { useConsent } from "@/lib/consent"

/**
 * Analytics only runs once the visitor has pressed OK on the cookie
 * notice. Visitors who have not yet done so get no script at all, which
 * is the gate this component has always enforced — the vendor behind it
 * is interchangeable, the consent is not.
 */
export default function Analytics() {
  const consent = useConsent()
  if (consent !== "accepted") return null

  // Vercel's script is only served on Vercel. Elsewhere visits are counted
  // by Cloudflare, which sets no cookie, when its token is set.
  if (process.env.NEXT_PUBLIC_ON_VERCEL) return <VercelAnalytics />
  const token = process.env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN
  if (!token) return null
  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
      strategy="lazyOnload"
    />
  )
}
