import { apiServer } from "@/lib/api-server"
import type { BrandSheet } from "@/lib/api"
import type { Design } from "@/lib/wordmark"

export type FeaturedSheet = BrandSheet & { slug: string }

/** The brand sheets chosen for the home page. Empty when none are set or the
 *  API is unreachable: the sections that show them then stay out. */
export async function loadFeatured(): Promise<FeaturedSheet[]> {
  try {
    return await apiServer<FeaturedSheet[]>("/api/v1/sheets/featured")
  } catch {
    return []
  }
}

/** Logos drawn by the engine for invented names, shown in the hero row when
 *  no real sheet is featured yet. They are examples, never linked or ticked. */
export const SAMPLE_LOGOS: { name: string; design: Design }[] = [
  { name: "Remindaid", design: { symbol: "bell", font: "outfit", palette: 4 } },
  {
    name: "Sablevet",
    design: { symbol: "leaf", font: "fraunces", palette: 9 },
  },
  {
    name: "Tailnudge",
    design: { symbol: "spark", font: "bricolage", palette: 7 },
  },
  { name: "Duepaw", design: { symbol: "paw", font: "sora", palette: 5 } },
  {
    name: "Harborvax",
    design: { symbol: "anchor", font: "manrope", palette: 8 },
  },
  {
    name: "Notalert",
    design: { symbol: "bell", font: "figtree", palette: 15 },
  },
]
