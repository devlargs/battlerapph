# Design

## Context

`DEFAULT_TITLE` in `apps/web/src/config/site.ts` is the home title and the fallback; `public/manifest.json` repeats it. `personJsonLd` (`lib/seo/entity-json-ld.ts`) builds the emcee's person; `emceeSnippet` (`lib/seo/page-snippets.ts`) builds the title and description. `EmceeDetail` already carries `firstName` and `lastName`, and the profile already prints them, so no data change is needed.

## Decisions

- **Title wording.** "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive" keeps the brand first, adds the exact second search phrase and keeps "FlipTop Lyrics". "Transcripts" leaves the title; it stays in the H1, the description and every battle title. 63 characters fits a search result.
- **Real name in structured data.** `givenName` and `familyName` when present, and the full name appended to `alternateName` after the other aliases, without duplicates and never equal to the alias.
- **Real name in the description, not the title.** The emcee title was set by `emcee-page-seo` and leads with the alias people search for. The description gains "Real name: <full name>." between the bio and the record, unless the bio already contains the name. The 300 character limit still applies.
- **One helper** for the full name (`emceeFullName`) in `page-snippets.ts`, used by both builders.

## Out of code (reported to the owner, not built)

- `www.battlerapph.com` has no DNS record, so the existing `www` redirect can never answer. It needs a DNS record and a Railway domain.
- Search Console and Bing Webmaster Tools: verify the address and submit `/sitemap.xml`.
- A verification meta tag or IndexNow would need a new environment variable or third-party service, so neither is added here.

## Risks

- Google may rewrite a title it finds repetitive. The brand still leads, so the worst case is the old appearance.
