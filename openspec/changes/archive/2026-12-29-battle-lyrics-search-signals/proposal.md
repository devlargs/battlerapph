# Proposal

## Why

A battle's "<A> vs <B> lyrics & verses" heading is no longer visible, so search engines may give it less weight. The site also describes itself as a FlipTop archive, while it holds other leagues too, such as Motus.

## What Changes

- Every battle page with a transcript also names itself "<A> vs <B> lyrics & verses" in structured data, built from the same text as its hidden heading.
- The home page's title becomes "Battle Rap PH | Battle Rap Philippines Lyrics, FlipTop & More" (61 characters). Its description, the statement on the home page, the organisation's description, the app manifest and the guide for AI assistants name FlipTop, Motus and other leagues.
- An SEO-first rule is added to the project instructions.
- Out of scope: the titles of `/emcees` and `/events`, and the FlipTop 1v1 record, which counts FlipTop battles only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `seo-and-sitemap`: battle pages name their lyrics in structured data; the brand title and descriptions cover more leagues than FlipTop
- `home-page`: the site statement names more leagues than FlipTop

## Impact

- `apps/web`: `lib/lyrics-title.ts`, `lib/seo/json-ld.ts`, `lib/seo/llms.ts`, `lib/home-intro.ts`, `config/site.ts`, `BattleDetail.tsx`, `manifest.json`, tests, `CHANGELOG.md`, `CLAUDE.md`
- Root `CLAUDE.md`
- No migration, dependency or environment variable
