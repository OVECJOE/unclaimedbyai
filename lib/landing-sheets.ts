import { ApiError, type BrandSheet } from "@/lib/api"
import { apiPublic } from "@/lib/api-public"
import samples from "@/lib/sample-brands.json"
import type { Design } from "@/lib/wordmark"

export type FeaturedSheet = BrandSheet & { slug: string }

const SAMPLE_PREFIX = "example-"

/** Platforms found taken in the real checks, by the same sample name. */
export const SAMPLE_TAKEN: Record<string, string[]> = Object.fromEntries(
  (samples as { name: string; taken: string[] }[]).map((one) => [
    one.name,
    one.taken,
  ])
)

/** Six brands drawn once with the image model, kept in the repo. They fill
 *  the page until real sheets are featured. Their .com, .ai and username
 *  results come from real checks, dated on the sheet. */
export const SAMPLE_SHEETS: FeaturedSheet[] = (
  samples as {
    name: string
    about: string
    design: Omit<Design, "art">
    art: Design["art"]
    checked_at: string
    domains: { tld: string; free: boolean }[]
    handles: { free: number; of: number }
    taken: string[]
  }[]
).map((one) => ({
  slug: `${SAMPLE_PREFIX}${one.name.toLowerCase()}`,
  name: one.name,
  about: one.about.charAt(0).toUpperCase() + one.about.slice(1) + ".",
  mark: { ...one.design, art: one.art },
  shared_at: one.checked_at,
  checked_at: one.checked_at,
  score: null,
  domains: one.domains,
  handles: one.handles,
  app_store: null,
}))

/** The logos in the hero row: the featured real sheets that have a drawn
 *  mark when there are at least three, otherwise the examples. */
export async function loadRow(): Promise<FeaturedSheet[]> {
  try {
    const real = await apiPublic<FeaturedSheet[]>(
      "/api/v1/sheets/featured",
      3600
    )
    const drawn = real.filter((one) => one.mark?.art)
    if (drawn.length >= 3) return drawn
  } catch {}
  return SAMPLE_SHEETS
}

/** A brand sheet by its slug: an example from the repo, or a shared one. */
export async function getSheet(slug: string): Promise<BrandSheet | null> {
  const example = SAMPLE_SHEETS.find((one) => one.slug === slug)
  if (example) return example
  try {
    return await apiPublic<BrandSheet>(
      `/api/v1/sheets/${encodeURIComponent(slug)}`,
      60
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
