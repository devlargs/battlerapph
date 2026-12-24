# Proposal

## Why

Every server-rendered page and sitemap on the public site is sent uncompressed
(issue #32): battle pages are 0.8 to 1.6 MB on the wire where gzip would make
them 55 to 120 KB. That slows first paint on Philippine mobile connections,
wastes Googlebot's crawl budget on the pages we most want ranked, and costs
Railway egress on every view. Static assets only get gzip when it is listed
first in `Accept-Encoding`, and never Brotli.

## What Changes

- Build-time Brotli and gzip copies of the site's static assets, served by
  `Accept-Encoding` negotiation.
- Pages, sitemaps and other text responses rendered by the server are
  compressed on the way out (Brotli preferred, then gzip), with
  `Vary: Accept-Encoding`, including pages served from the response cache.
- Clients that send no `Accept-Encoding` (or refuse every encoding) keep
  getting the plain response.
- No CDN or other third party; no new dependency or environment variable.

## Capabilities

### New Capabilities
- `response-compression`: how the public site negotiates and applies
  compression for its pages, sitemaps and static assets.

### Modified Capabilities

## Impact

- `apps/web/vite.config.ts` (Nitro options), a new Nitro server middleware in
  `apps/web/src/server/`, and a pure negotiation helper with tests in
  `apps/web/src/lib/`.
- `apps/web/CLAUDE.md` documents where compression runs relative to the SWR
  cache and the CSP nonce.
- Slight CPU cost per page response on the web service; large egress drop.
