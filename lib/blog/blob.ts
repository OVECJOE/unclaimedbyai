/**
 * Which credentials the blog's image store is reached with. Left to itself
 * the SDK prefers Vercel's OIDC identity whenever a store id is set, which
 * fails if that identity has no access to the store. The store's own token
 * is used when there is one.
 */
export function blobAuth(): { token?: string } {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  return token ? { token } : {}
}
