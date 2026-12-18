import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-pathname", request.nextUrl.pathname)
  // Path with its query, so a sign-in bounce comes back to the same view.
  requestHeaders.set(
    "x-path-query",
    request.nextUrl.pathname + request.nextUrl.search
  )

  return NextResponse.next({
    request: { headers: requestHeaders },
  })
}

export const config = {
  // Only the dashboard reads these headers; every other page skips this.
  matcher: ["/dashboard/:path*"],
}
