// What the host asks to know the server is up. It asks nothing of the API or
// the database, so a slow one of those never restarts a healthy site.
export const dynamic = "force-static"

export function GET() {
  return new Response("ok")
}
