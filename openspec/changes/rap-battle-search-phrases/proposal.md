# Proposal

## Why

The site should rank for "battlerapph", "battle rap ph", "battle rap philippines", "rap battle philippines" and "rap battle ph". On 2026-12-25 the live home page is indexable and names "Battle Rap PH" and "Battle Rap Philippines", but the words "rap battle" appear nowhere on it, and the one-word "BattleRapPH" is only in structured data, never in text a visitor can read.

## What Changes

- The home page description and opening statement say "rap battle" in a natural sentence, and the statement also gives the one-word name BattleRapPH.
- The About page says the site is also known as Battle Rap Philippines and BattleRapPH, and its search description mentions Philippine rap battles.
- The battles list description says "Philippine rap battle" instead of "Philippine battle rap battle".
- The structured data adds the site's domain as an alternate name and its own Ko-fi page as a profile.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: "Brand search signals", "Organisation logo", "Battles list description".
- `home-page`: "Site statement".
- `about-page`: "About page".

## Impact

- `apps/web`: site config, manifest, home intro, About page, structured data, battles list description, tests, `CHANGELOG.md`.
- No migration, dependency, environment variable or layout change.
