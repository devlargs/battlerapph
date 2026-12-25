# Proposal

## Why

The site should be found for "battle rap ph", "battle rap philippines" and an emcee's name. An audit of the live site (2026-12-25) shows it is crawlable and indexable, with titles, descriptions, canonical addresses, structured data and a sitemap on every page. Two on-page gaps remain:

- The home page title, the strongest signal a page has, says "Battle Rap PH" but never "Battle Rap Philippines". That phrase is only in the description and the opening paragraph.
- An emcee page shows the emcee's real name (for example "Marlon Peroramas" under "Loonie") but tells search engines nothing about it: it is absent from the person's structured data and from the search description. Searches for a real name, or for "<alias> real name", have nothing to match.

Everything else found by the audit is outside the code (see design.md): the `www` address does not resolve, and ranking for a new address depends on Search Console, time and links from other sites.

## What Changes

- Home page title, and the fallback title, becomes "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive" (63 characters).
- An emcee page whose emcee has a real name on record adds it to the person's structured data (given name, family name, and the full name among the alternate names) and to the search description ("Real name: <full name>.").

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: "Brand search signals" (new title), "Emcee profile page data" (real name), "Emcee search snippet" (real name).

## Impact

- `apps/web`: `config/site.ts`, `public/manifest.json`, `lib/seo/entity-json-ld.ts`, `lib/seo/page-snippets.ts`, their tests, the emcee route, `CHANGELOG.md`.
- No migration, no new dependency, no new environment variable.
