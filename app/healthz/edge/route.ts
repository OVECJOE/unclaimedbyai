// How the host's edge describes a caller to this server: their own request
// told back to them. Read before trusting any of it for redirects or limits.
export const dynamic = "force-dynamic"

export function GET(request: Request) {
  const asked = ["x-forwarded-proto", "x-forwarded-for", "x-forwarded-host"]
  return Response.json(
    Object.fromEntries(asked.map((name) => [name, request.headers.get(name)])),
    { headers: { "Cache-Control": "no-store" } }
  )
}
