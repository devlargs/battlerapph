# Proposal

## Why

Issue #36: `www.battlerapph.com` does not resolve, every address clean-up
(trailing slash, spelled-out default search settings) answers a temporary
307, `//battles` bounces through plain http, and a slug typed with a capital
letter answers 404. Search engines keep the old address on a 307 and a dead
link passes nothing, so the site is losing links it should be collecting
now that the production domain is live.

## What Changes

- A request for `www.battlerapph.com` answers 301 to the same address on the
  bare domain.
- A page address with a trailing slash, repeated slashes or capital letters
  answers one 301 to the lower-case, slash-less address on the same host,
  with the query kept. Files (anything with an extension), assets and server
  calls are left alone.
- The redirect that drops spelled-out default search settings becomes a 301.
  Other temporary redirects (maintenance page) stay temporary.
- Railway: add `www.battlerapph.com` to the production `web` service. DNS,
  Search Console and Bing Webmaster Tools are done by the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: new requirements for the canonical host and canonical
  page addresses, and for the default-settings clean-up redirect being permanent.

## Impact

- `apps/web/src/lib/canonical-address.ts` (new, pure rules + tests),
  `apps/web/src/server/canonical-address.ts` (new Nitro middleware),
  `apps/web/vite.config.ts` (register it).
- No migration: every stored slug and id is lower case (`slugify`, uuid ids),
  so lower-casing the address before lookup is enough.
- Railway production `web` service domains; DNS record at the registrar.
