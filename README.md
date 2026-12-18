# Hi, I'm UnclaimedbyAI

You have something to build and no name for it. Tell me what it is, and I'll
help you find one that isn't already somebody else's.

## What I do

- **I come up with names** from your idea, and drop the ones that won't work,
  telling you why.
- **I ask about web addresses**, so you know which are already registered.
- **I look for the handle** on social sites.
- **I ask AI chatbots** what the name means to them, in case it already means
  something you don't want.
- **I search the App Store** for the same name or a look-alike.
- **I look on Instagram and TikTok** when you open a name.
- **I pick which checks matter** for your idea, and you can change them.
- **I put it into one score**, so you can compare.

## What I can't do yet

I'd rather say "I don't know" than tell you a name is free when it isn't.

- **Google Play:** I search it when you open a name, but I can miss even big
  apps, so look yourself before you decide.
- **Instagram, TikTok, Threads and Reddit:** "no account found" is not a
  promise that you can register the handle.
- **Telegram:** I can tell you a name is taken. I can't promise one is free.
- **Trademarks:** I don't check them. "Unregistered domain" doesn't mean
  "legally yours", so check before you spend money on a name.

Find me at [unclaimedbyai.com](https://unclaimedbyai.com).

---

## For developers

Next.js frontend for UnclaimedbyAI: landing, product, pricing, blog, auth, user dashboard (search history, billing, account), and the blog admin. shadcn/ui + Tailwind v4.

## Run locally

The frontend expects the API on `http://127.0.0.1:8007`, which is what
`docker compose up` in `../unclaimedbyai-api` serves. Start that first.

```bash
cd ../unclaimedbyai-api && docker compose up --build
cd - && npm install && npm run dev
```

`NEXT_PUBLIC_API_URL` in `.env.local` points at that port. The turnstile
site key is left empty locally, and the compose API has no turnstile
secret, so the bot-check gate stays open and anonymous flows work without
a Cloudflare account.

## Deploy

The site is one Docker service on Koyeb, beside the API: `Dockerfile` builds
it and runs the standalone server. A push to `master` deploys.

- **Port** 3000, health check `GET /healthz`.
- **Needed at build time:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_COOKIE_DOMAIN`,
  `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_NAMECHEAP_AFFILIATE_URL` and
  `BLOG_DATABASE_URL`. Each has an `ARG` in the Dockerfile; a new
  `NEXT_PUBLIC_` variable needs one too.
- **Needed at run time:** `BLOG_DATABASE_URL`, `BLOG_SESSION_SECRET`,
  `BLOG_EMAIL_FROM`, `RESEND_API_KEY`, `BLOB_READ_WRITE_TOKEN`.
- **Optional:** `NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN` counts visits.
- **One instance.** Cached pages live on the server's own disk, so a second
  one would need a shared cache.

## Layout

- `app/(public)/` — landing, product, pricing, blog, auth
- `app/dashboard/` — search home, history, billing, account (live API data)
- `app/admin/blog/` — blog CMS (live, Neon-backed)
- `components/`, `lib/`, `hooks/` — UI + helpers

Backend lives in `../unclaimedbyai-api` (tracked in its README). Prototype reference lives in `../unclaimed-app` (`frontend/lib/api.ts` for the client shape, `app/report/[id]` + `unlock-button.tsx` for the report/paywall flow).

---

## Integration TODO

Conventions: `[YOU]` owner, `[BE]` backend engineer (provides endpoints), `[SEC]` security analyst (reviews). Backend-side work is tracked in the backend README — this file is the frontend side.

### Phase 0 — Client foundations

- [x] `lib/api.ts`: typed fetch client (`NEXT_PUBLIC_API_URL`, `ApiError` with status, per-call timeouts, cookie credentials, no hand-rolled auth headers) + `lib/api-server.ts` cookie-forwarding helpers for server components.
- [x] Add `.env.example` entries: `NEXT_PUBLIC_API_URL` (browser + server, same origin policy via CORS).
- [x] Auth wiring: magic-link via API on `/auth`, Google button to API OAuth start, session-aware dashboard header (account menu vs Sign In), sign-out action, logged-out dashboard/history redirect to `/auth`.
- [ ] `[SEC]` Review: no tokens in `localStorage`, no API keys in client bundle, `redirect`/`returnTo` params validated (no open redirects), checkout return URLs verified server-side.

### Phase 1 — Replace mocks with live data

- [ ] `[YOU]` Dashboard home: brief form → `POST generate` → candidate list → `POST` report per name (parallel with per-row pending/error states, mirroring prototype `app/page.tsx` flow).
- [x] `/dashboard/history` + `[searchId]`: real search list/detail from the API with per-name live check panels.
- [x] Public SEO results page `/searches/[query]`: canonical search + names with latest check details + aggregate stats, ISR-cached, keyword-rich metadata.
- [x] Report view (`results/[name]`): live pillar scores, per-model AI output as text, check timestamps; mock `name-reports.ts` deleted. No locked state exists in the credit model (first check free, rechecks prepaid), so no unlock CTA applies.
- [x] Billing: balances + DB-driven packs with Stripe Checkout redirect, success/cancel banners, real order history. Mock `lib/billing.ts` deleted.
- [x] Pricing page: live packs from the API with hardcoded fallback for offline builds.
- [x] Account page: live profile, prefs, delete flow; mock fixtures (`SEARCH_HISTORY`, `SEARCH_RESULTS`, billing mocks) deleted.
- [x] Landing community count wired to live user totals with static fallback.

### Phase 2 — UX hardening

- [ ] `[YOU]` Every data fetch gets loading, empty, and error states (the blog empty-state SVG pattern is the house style to reuse).
- [ ] `[YOU]` Long pipelines need feedback: checks can take 10s+ across providers — skeleton rows + per-pillar progress if the backend streams it, otherwise honest spinners with timeout messaging.
- [ ] `[YOU]` Mobile pass on dashboard flows (tables → stacked cards below `md:`, sticky save/checkout actions reachable without scrolling).
- [ ] `[SEC]` Abuse-facing copy: rate-limit (429), out-of-credits, and re-check-cost states must be explicit UI, not generic errors — confirm message contracts with `[BE]`.

### Phase 3 — Launch readiness

- [ ] `[ALL]` Staging end-to-end: signup → free checks → buy pack → re-check → refund, on staging URLs with test Stripe keys.
- [ ] `[YOU]` Remove all remaining mock fixtures and dead prototype-copy code; `grep` for `localhost:8000`, placeholder UUIDs, and `$2` hardcoded prices before launch.
- [ ] `[SEC]` Final pass: no secrets in bundle (`NEXT_PUBLIC_` audit), docs/schema unreachable from the client side, cookie flags (`Secure`, `SameSite`) verified in prod.
