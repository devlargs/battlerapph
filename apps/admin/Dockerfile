# Admin console image. Built by Railway from the repo root (build context
# "."), so the workspace package @battlerapph/utils and the root lockfile are
# available. Railway passes service variables as build args when declared.

FROM node:22-slim AS build
WORKDIR /repo

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

COPY package.json package-lock.json ./
COPY apps/admin/package.json apps/admin/
COPY packages/utils/package.json packages/utils/
RUN npm ci -w battlerapph-admin --no-audit --no-fund

COPY packages/utils packages/utils
COPY apps/admin apps/admin
RUN npm run build -w battlerapph-admin

FROM caddy:2-alpine
COPY apps/admin/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/admin/dist /srv
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
