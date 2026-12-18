FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Koyeb passes its variables to the build only where an ARG names them.
# The NEXT_PUBLIC_ ones are written into the browser's files here, so
# changing one needs a new build.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_COOKIE_DOMAIN
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ARG NEXT_PUBLIC_NAMECHEAP_AFFILIATE_URL
ARG NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN
# The blog's pages are written at build time, from its database.
ARG BLOG_DATABASE_URL
ENV NEXT_TELEMETRY_DISABLED=1
# Without it the build passes and every blog page is missing.
RUN test -n "$BLOG_DATABASE_URL" || { echo "BLOG_DATABASE_URL is not set"; exit 1; }
# Each build names itself: see deploymentId in next.config.ts.
RUN DEPLOY_ID=$(date +%s) npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    MALLOC_ARENA_MAX=2

# The server runs as "node" and keeps re-rendered pages in .next, so it
# must own them.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", "server.js"]
