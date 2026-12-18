import type { NextConfig } from "next"

if (!process.env.NEXT_PUBLIC_API_URL && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Without it the browser, server fetches, the sitemap, and llms.txt all point at localhost, and the app builds broken."
  )
}

const nextConfig: NextConfig = {
  // The Docker image runs this: the server and only the files it needs.
  output: "standalone",
  // A browser holding a page from before a deploy reloads instead of asking
  // for files the new server does not have.
  deploymentId: process.env.KOYEB_GIT_SHA?.slice(0, 12) || undefined,
  env: { NEXT_PUBLIC_ON_VERCEL: process.env.VERCEL ? "1" : "" },
  // No remote hosts: with a wildcard here, anyone could use /_next/image as
  // a proxy and spend the free image-optimisation quota. Pictures from other
  // sites (blog covers, company logos) are shown with `unoptimized`.
  images: {
    remotePatterns: [],
  },
  allowedDevOrigins: ["127.0.0.1"],
  // The brand pack's typefaces are read from disk when a pack is drawn.
  outputFileTracingIncludes: {
    "/pack/*/download": ["./lib/brand-pack/fonts/**/*"],
  },
  // Idea Court's characters are fetched once and kept, not asked after on every
  // visit. A changed character needs a new file name.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          // A browser that has been here once never asks over plain http.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Only the site itself may frame its pages (the editor previews); this also keeps the sign-in consent
          // and Connect pages from being clicked through.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      {
        source: "/court/people/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ]
  },
  // The playground is gone. Its addresses still arrive from old emails,
  // bookmarks and search engines.
  async redirects() {
    return [
      // Plain http goes to https. Koyeb's edge writes this header itself, so
      // it is the caller's real scheme; only the live address is matched, so
      // a local server is left alone.
      {
        source: "/:path*",
        has: [
          { type: "header", key: "x-forwarded-proto", value: "http" },
          { type: "host", value: "www.unclaimedbyai.com" },
        ],
        destination: "https://www.unclaimedbyai.com/:path*",
        permanent: true,
      },
      // The 4-Letter Challenge has ended; its page is gone.
      { source: "/challenge", destination: "/", permanent: true },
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
