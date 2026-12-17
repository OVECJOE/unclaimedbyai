/** A name's brand pack: its price, its checkout, and the pack by its link. */
import { apiRequest } from "./api"
import { getAnonSessionId } from "./anon"
import type { CheckReport } from "./api"
import type { Design } from "./wordmark"

export type Pack = {
  id: string
  name: string
  design: Design
  design_ref: string | null
  status: "pending" | "paid" | "failed" | "refunded"
  /** Where the link went, masked. */
  email: string | null
  amount_minor: number
  currency: string
  paid_at: string | null
  created_at: string
  /** The check, whole, once the pack is paid. */
  report: CheckReport | null
}

export type PackPrice = { amount_minor: number; currency: string; pro: boolean }

export const packPrice = () => apiRequest<PackPrice>("/api/v1/packs/price")

/** Starts the checkout for the logo exactly as the page draws it. */
export const startPack = (input: {
  name: string
  design: Design
  designId?: string | null
}) =>
  apiRequest<{ checkout_url: string; id: string }>("/api/v1/packs/checkout", {
    method: "POST",
    body: {
      name: input.name,
      design: input.design,
      design_id: input.designId || undefined,
      anon_session_id: getAnonSessionId(),
    },
    timeoutMs: 20000,
  })

export const getPack = (id: string, base?: string) =>
  apiRequest<Pack>(`/api/v1/packs/${encodeURIComponent(id)}`, {
    ...(base ? { base } : {}),
  })
