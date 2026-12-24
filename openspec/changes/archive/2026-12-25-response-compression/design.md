# Design

## Context

The web app is TanStack Start on Nitro (`nitro-nightly`, h3 v2). Nitro builds
the app's middleware chain as: route-rule middleware (headers), then global
middleware (static file server first, then any registered middleware), then
routed middleware, then the SWR cache middleware, then the route handler
(TanStack Start's SSR handler, where the CSP nonce is created). The cache
stores headers with the body, so the CSP header and nonce come out of the
cache together.

Static assets are served by Nitro's static handler, which already negotiates
`.br`/`.gz`/`.zst` copies by `Accept-Encoding` quality, but the build does not
produce those copies (`compressPublicAssets` defaults to `false`).

## Goals / Non-Goals

**Goals:** compress dynamic text responses outside the cache; pre-compress
static assets; no new dependency, env var or third party.

**Non-Goals:** zstd for dynamic responses; caching compressed bodies; a CDN.

## Decisions

- **Static assets: `compressPublicAssets: { gzip: true, brotli: true }`.**
  Nitro writes `.br`/`.gz` copies at build and its static handler picks one.
  zstd is left off to keep the build small and the matrix simple.
- **Dynamic responses: a Nitro global middleware** registered through the
  `handlers` option with `middleware: true`. Global middleware runs before the
  cache middleware, so it sees every response (fresh or cached) after the
  cache, and one cached plain body serves every encoding. The nonce is never
  touched: the middleware only re-encodes the body and keeps the headers.
  Alternative considered: the `response` runtime hook; it cannot replace the
  response body, so it is unusable.
- **Streaming compression** with `node:zlib` streams bridged by
  `Duplex.toWeb` and `pipeThrough`, so a streamed SSR render keeps streaming
  and no full copy is buffered. Brotli quality 5 (fast, close to gzip-9 size
  for HTML) and gzip level 6.
- **Negotiation in a pure helper** (`src/lib/content-encoding.ts`): parses
  `Accept-Encoding` with q-values (`*` counts for both), prefers `br` over
  `gzip`, and decides whether a content type is compressible. Unit-tested with
  Vitest without Nitro.
- **Headers:** drop `Content-Length`, weaken a strong `ETag` to `W/`, append
  `Vary: Accept-Encoding` for compressible types even when not compressing.
  Skip `HEAD`, 204/304, bodies already encoded, `no-transform`, and known
  lengths under 1 KB.

## Risks / Trade-offs

- [CPU per request on cache hits] → Brotli quality 5 keeps it to a few ms for
  the largest pages; caching encoded variants can come later if needed.
- [Nightly Nitro changes the middleware order] → the change verifies a cached
  hit is compressed with `curl` against a local production build.

## Migration Plan

Ships with the next web deploy; rollback is reverting the commit.
