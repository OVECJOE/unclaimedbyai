import "server-only"
import { API_ORIGIN, ApiError } from "./api"

/** Public data from the API, asked without anyone's cookies and kept for a
 *  while, so a page built from it is rendered once and not once a visit. */
export async function apiPublic<T>(
  path: string,
  revalidate: number
): Promise<T> {
  const res = await fetch(`${API_ORIGIN}${path}`, {
    next: { revalidate },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) throw new ApiError(res.status, "Request failed")
  return (await res.json()) as T
}
