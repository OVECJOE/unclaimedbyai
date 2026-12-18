/**
 * Registrar affiliate links, in one place.
 *
 * The formats live here rather than being scattered across components, so
 * adding a registrar or retiring one is a change to this file alone.
 *
 * Namecheap is the only program today. It runs on Impact, which takes
 * ?u=<encoded landing URL> and ?subId1=<placement>.
 *
 * It is enabled by NEXT_PUBLIC_NAMECHEAP_AFFILIATE_URL (the Impact link,
 * base only). With no link set, no link renders, so nothing ships broken.
 * Set it on the host, then redeploy, since it is baked in at build time and an
 * existing deployment will not pick it up at runtime.
 */

/** Surface an affiliate link appears on. Tagged per placement so earning can
 *  be compared across surfaces in each network's reporting. */
export type AffiliatePlacement =
  | "check-chips"
  | "keeper-card"
  | "watch-email"
  | "post-checkout"
  | "results-table"
  | "report-domains"
  /** The browser extension's side-panel verdict. */
  | "extension-panel"

export type Registrar = "namecheap"

const namecheapBase = process.env.NEXT_PUBLIC_NAMECHEAP_AFFILIATE_URL

/** The Namecheap landing page a checked domain should resolve to, so the
 *  visitor lands on the search result for the exact name they just saw
 *  marked free rather than on a generic homepage. */
function namecheapLanding(domain: string): string {
  return `https://www.namecheap.com/domains/registration/results.aspx?domain=${domain}`
}

/**
 * The affiliate link for a registrar, or null when that program has no link
 * configured. Callers must handle null by rendering no link.
 */
export function affiliateLink(
  registrar: Registrar,
  placement: AffiliatePlacement,
  domain?: string
): string | null {
  if (registrar !== "namecheap" || !namecheapBase) return null
  const url = new URL(namecheapBase)
  if (domain) {
    url.searchParams.set("u", namecheapLanding(domain))
  }
  url.searchParams.set("subId1", placement)
  return url.toString()
}

/**
 * The link for a chip that names one specific domain, with the registrar so
 * callers can name it in tooltips and disclosures.
 */
export function registrarLink(
  placement: AffiliatePlacement,
  domain: string
): { href: string; registrar: Registrar } | null {
  const href = affiliateLink("namecheap", placement, domain)
  return href ? { href, registrar: "namecheap" } : null
}
