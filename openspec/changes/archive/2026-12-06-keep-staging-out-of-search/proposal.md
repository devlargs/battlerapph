# Proposal

## Why

The staging copy of the public site is fully crawlable: `robots.txt` allows everything and advertises the sitemap, and no page asks not to be indexed. Search engines can index staging and have it compete with production (GitHub issue #4).

## What Changes

- The site decides at build time whether it may be indexed, from a `VITE_INDEXABLE` setting. Only the exact value `true` makes it indexable; anything else (including unset) does not, so a forgotten setting never exposes a test copy.
- `robots.txt` becomes a server response instead of a static file. Indexable: today's rules (disallow `/debug` and `/account/`, advertise the sitemap). Not indexable: `Disallow: /` for every crawler and no sitemap line.
- When not indexable, every page carries `<meta name="robots" content="noindex, nofollow">`.
- `VITE_INDEXABLE` is added to `apps/web/.env.example` and set to `true` on the production web service only.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: the Robots rules requirement gains the indexable / not-indexable split and the site-wide noindex for non-production copies.

## Impact

- `apps/web`: `public/robots.txt` removed, new `robots.txt` server route, root head meta, site config, `.env.example`, env typings.
- Railway: production web service needs `VITE_INDEXABLE=true` before the next production deploy, or production becomes non-indexable.
