import { ApiError, type BrandSheet } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import samples from "@/lib/sample-brands.json"
import type { Design } from "@/lib/wordmark"

export type FeaturedSheet = BrandSheet & { slug: string }

const SAMPLE_PREFIX = "example-"

/** Six brands drawn once with the image model, kept in the repo. They fill
 *  the home page until real sheets are featured. Their .com, .ai and
 *  username results come from real checks, dated on the sheet. */
/** Platforms found taken in the real checks, by the same sample name. */
export const SAMPLE_TAKEN: Record<string, string[]> = Object.fromEntries(
  (samples as { name: string; taken: string[] }[]).map((one) => [
    one.name,
    one.taken,
  ])
)

export const SAMPLE_SHEETS: FeaturedSheet[] = (
  samples as {
    name: string
    about: string
    design: Design
    art?: NonNullable<Design["art"]>
    checked_at: string
    domains: { tld: string; free: boolean }[]
    handles: { free: number; of: number }
    taken: string[]
  }[]
).map((one) => ({
  slug: `${SAMPLE_PREFIX}${one.name.toLowerCase()}`,
  name: one.name,
  about: one.about.charAt(0).toUpperCase() + one.about.slice(1) + ".",
  mark: one.art ? { ...one.design, art: one.art } : one.design,
  variant: 0,
  shared_at: one.checked_at,
  checked_at: one.checked_at,
  score: null,
  domains: one.domains,
  handles: one.handles,
  app_store: null,
}))

/** The logos in the hero row: the featured real sheets when there are at
 *  least three, otherwise the examples, drawn and plain ones alternating. */
export async function loadRow(): Promise<FeaturedSheet[]> {
  try {
    const real = await apiServer<FeaturedSheet[]>("/api/v1/sheets/featured")
    if (real.length >= 3) return real
  } catch {}
  const drawn = SAMPLE_SHEETS.filter((one) => one.mark?.art)
  const plain = SAMPLE_SHEETS.filter((one) => !one.mark?.art)
  return drawn.flatMap((one, index) => [one, plain[index]]).filter(Boolean)
}

/** A brand sheet by its slug: an example from the repo, or a shared one. */
export async function getSheet(slug: string): Promise<BrandSheet | null> {
  const example = SAMPLE_SHEETS.find((one) => one.slug === slug)
  if (example) return example
  try {
    return await apiServer<BrandSheet>(
      `/api/v1/sheets/${encodeURIComponent(slug)}`
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
