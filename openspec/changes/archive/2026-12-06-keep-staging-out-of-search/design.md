# Design

## Context

`robots.txt` is a static file in `apps/web/public`. Settings reach the site as `VITE_*` variables baked in at build time (Railway service variables), the same way `VITE_MAINTENANCE_MODE` works. TanStack Start server routes already serve `/sitemap.xml`.

## Goals / Non-Goals

**Goals:** fail closed — a build without the setting is not indexable.

**Non-Goals:** an `X-Robots-Tag` header (the meta tag plus `Disallow: /` is enough for HTML pages; the issue accepts either).

## Decisions

- **One parser, `isIndexable(value)`** in `src/lib/indexing.ts`: `true` only for `"true"` (trimmed, case-insensitive). Mirrors `isMaintenanceMode` and is unit-testable without the app's Vite plugins. Alternative `VITE_SITE_ENV=production` was rejected: one boolean is harder to get wrong.
- **`robots.txt` body built by a pure function** `robotsTxt(indexable, siteUrl)` in `src/lib/seo/robots.ts`, served by a `robots[.]txt` server route; the static file is deleted so it cannot shadow the route.
- **Noindex meta in the root route head.** Child pages that set their own robots meta use `noindex` already, so whichever wins the dedupe still says noindex.

## Risks / Trade-offs

- [Production deployed without the variable becomes non-indexable] → set `VITE_INDEXABLE=true` on the production web service before this reaches `main`; noted in the summary to the user.

## Migration Plan

Set the Railway variable on production, then deploy. Rollback: revert the commit (static file returns).
