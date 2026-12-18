import "server-only"
import { createHash } from "node:crypto"

/**
 * Who is acting on the blog, for rate limits and one-boost-each.
 *
 * The browser cookie alone can be cleared or invented, so every row is
 * also keyed by the caller's network address. The stored fingerprint is
 * `<address hash>.<cookie>`; limits count by the address prefix, so a fresh
 * cookie from the same address does not reset them.
 */
export type Who = {
  /** What is stored on a comment or boost. */
  id: string
  /** Prefix shared by every row from this address. */
  prefix: string
  /** The bare cookie value, as rows written before addresses were added. */
  legacy: string
}

export function addressHash(headers: Headers): string {
  // The last address is the one the host's own edge added. Any before it
  // came with the request, so a caller could write whatever they liked.
  const forwarded = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()
  const address = forwarded || headers.get("x-real-ip") || "unknown"
  return createHash("sha256").update(address).digest("hex").slice(0, 16)
}

/** Cookie values come from the client: keep only a safe, short token. */
export function cleanCookie(value: string | undefined | null): string | null {
  return value && /^[a-f0-9]{32}$/.test(value) ? value : null
}

export function whoFrom(headers: Headers, cookie: string): Who {
  const address = addressHash(headers)
  return { id: `${address}.${cookie}`, prefix: `${address}.`, legacy: cookie }
}
