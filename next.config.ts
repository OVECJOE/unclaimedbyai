import type { NextConfig } from "next"

if (!process.env.NEXT_PUBLIC_API_URL && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Without it the browser, server fetches, the sitemap, and llms.txt all point at localhost, and the app builds broken."
  )
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  allowedDevOrigins: ["127.0.0.1"],
  // The playground is gone. Its addresses still arrive from old emails,
  // bookmarks and search engines.
  async redirects() {
    return [
      {
        source: "/dashboard/playground/watchlist",
        destination: "/dashboard/watchlist",
        permanent: true,
      },
      {
        source: "/dashboard/watch",
        destination: "/dashboard/watchlist",
        permanent: true,
      },
      {
        source: "/dashboard/playground/:path*",
        destination: "/dashboard",
        permanent: true,
      },
      { source: "/sandbox/:path*", destination: "/", permanent: true },
      // A checked name now lives at one address.
      {
        source: "/searches/:name",
        destination: "/check/:name",
        permanent: true,
      },
      { source: "/ideas", destination: "/", permanent: true },
      // Old result links, from emails and history.
      {
        source: "/results/:searchId(\\d+)",
        has: [{ type: "cookie", key: "sid" }],
        destination: "/dashboard/history/:searchId",
        permanent: false,
      },
      { source: "/results/:path*", destination: "/", permanent: false },
    ]
  },
  experimental: {
    // Radix ships one barrel entry that every ui/ component imports
    // from, so nothing in it tree-shakes. Naming it here pulls only
    // what each page actually uses, which trims the client bundle
    // regardless of the dev-server leak this used to also mitigate.
    optimizePackageImports: ["radix-ui"],
  },
}

export default nextConfig
