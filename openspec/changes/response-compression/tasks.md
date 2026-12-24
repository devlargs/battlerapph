# Tasks

## 1. Negotiation helper

- [x] 1.1 Add `apps/web/src/lib/content-encoding.ts` (pick `br`/`gzip`/none from `Accept-Encoding`, compressible content types) with `content-encoding.test.ts`; verify `npx vitest run src/lib/content-encoding.test.ts` passes

## 2. Compression in the server

- [x] 2.1 Add the compression middleware in `apps/web/src/server/` and register it as global Nitro middleware in `vite.config.ts`; verify `npm run typecheck -w webapp`
- [x] 2.2 Turn on `compressPublicAssets` (gzip, brotli) in `vite.config.ts`; verify `npm run build -w webapp` writes `.br` and `.gz` files in `.output/public`
- [x] 2.3 Run the production build locally and check with `curl` that an HTML page, a sitemap, the main script and the stylesheet come back with `content-encoding: br` for `Accept-Encoding: br, gzip`, a second request (`x-cache: HIT`) is still compressed, a request with no `Accept-Encoding` is plain, and the CSP nonce matches the body
- [x] 2.4 Document where compression runs (outside the SWR cache) in `apps/web/CLAUDE.md` and add a CHANGELOG line under `[Unreleased]`

## Workflow follow-up

- Archive the change once verified.
