# Design

## Context

Nitro `routeRules` put `swr` caching on `/battles/**`, `/emcees/**`, `/events/**` and `/locations/**`. The cache layer (ocache) passes no query parameters to a cached handler unless they are listed in `cache.allowQuery`; it also uses only those parameters in the cache key, rebuilding the query in `allowQuery` order. The list routes' `validateSearch` fills defaults and TanStack Router redirects when the canonical address differs from the request, so a stripped query loops forever.

## Goals / Non-Goals

**Goals:** list and detail pages resolve with their query string; the cache varies by query; a regression check that runs in CI.

**Non-Goals:** changing which search settings the list pages understand, or the cache durations.

## Decisions

- **`allowQuery: true` on every cached route with pages that read the query.** The query reaches the handler untouched and the full query string is part of the cache key. Alternative: per-route name lists (`['q','page','sort',…]`). Rejected: ocache rebuilds the query in list order, so a list out of step with the router's canonical order would loop again, and a search setting added later would be silently dropped on server renders.
- **Route rules live in `src/lib/route-rules.ts`**, imported by `vite.config.ts`, so a Vitest test can assert them without the Nitro plugin.
- **Smoke script** `apps/web/scripts/smoke-routes.mjs` boots `.output/server/index.mjs` on a free port, follows redirects manually (limit 5) for the list URLs, and fails on a loop, a non-200 final status, or a lost `page`. It needs no Supabase env (loaders skip data when it is not configured). Run by `npm run smoke -w webapp` and by CI staging after the build.

## Risks / Trade-offs

- [Arbitrary query strings create cache entries] → the memory cache is an LRU capped at 10,000 entries; evictions only cost a re-render.
