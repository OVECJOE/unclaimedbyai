import { ApiError, type BrandSheet } from "@/lib/api"
import { apiServer } from "@/lib/api-server"
import samples from "@/lib/sample-brands.json"
import type { Design } from "@/lib/wordmark"

export type FeaturedSheet = BrandSheet & { slug: string }

const SAMPLE_PREFIX = "example-"

/** Six brands drawn once with the image model, kept in the repo. They fill
 *  the home page until real sheets are featured. They are examples: no
 *  availability is claimed for them, and their pages say so. */
export const SAMPLE_SHEETS: FeaturedSheet[] = (
  samples as {
    name: string
    about: string
    design: Design
    art: NonNullable<Design["art"]>
  }[]
).map((one) => ({
  slug: `${SAMPLE_PREFIX}${one.name.toLowerCase()}`,
  name: one.name,
  about: one.about.charAt(0).toUpperCase() + one.about.slice(1) + ".",
  mark: { ...one.design, art: one.art },
  variant: 0,
  shared_at: "",
  checked_at: null,
  score: null,
  domains: [],
  handles: null,
  app_store: null,
}))

/** The brand sheets shown on the home page: the featured real ones when
 *  there are at least three, otherwise the six examples. */
export async function loadFeatured(): Promise<FeaturedSheet[]> {
  try {
    const real = await apiServer<FeaturedSheet[]>("/api/v1/sheets/featured")
    if (real.length >= 3) return real
  } catch {}
  return SAMPLE_SHEETS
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
