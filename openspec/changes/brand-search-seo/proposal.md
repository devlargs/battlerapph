# Proposal

## Why

Searching Google for "battle rap ph" or "battle rap philippines" does not surface the site. The live site is crawlable (robots.txt allows it, the sitemap index resolves, pages answer 200 with canonicals), so nothing blocks indexing. What's missing is the signal for those exact searches. The home page's only H1 is this month's featured match-up ("Si7ick vs Ivar"). The phrase "Battle Rap Philippines" appears nowhere on the site. The Organization and WebSite structured data give only the bare name, so Google has nothing to tie the site to either search.

## What Changes

- Home page title becomes "Battle Rap PH | Battle Rap Philippines Archive & Lyrics" and its description names both "Battle Rap PH" and "Battle Rap Philippines". The site-wide default title and description match.
- The home page gets a visible brand intro above the featured battle. It has an H1 reading "Battle Rap PH" and a short paragraph that says "Battle Rap Philippines" and what the archive holds (battles, emcees, events, venues, searchable lyrics) using the live counts. The featured battle's match-up heading becomes an H2, so the page has exactly one H1.
- The Organization and WebSite structured data on the home page carry `alternateName` ("Battle Rap Philippines", "BattleRapPH") and a `description`. WebSite also states `inLanguage`. Organization states `areaServed` Philippines.
- The footer's brand blurb names "Battle Rap Philippines", so every page links the brand to the phrase.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: adds a "Brand search signals" requirement (home title and description wording, structured data alternate names) and extends "Organisation logo" into the full organisation description.
- `home-page`: adds a "Brand intro" requirement (single H1 naming the site, intro mentioning Battle Rap Philippines).

## Impact

- `apps/web`: home route head, root route default head, `lib/seo/json-ld.ts` (+ tests), `components/Home.tsx` (new intro band, featured heading level), `components/AppShell.tsx` footer blurb, `config/site.ts` default description, `CHANGELOG.md`.
- No new dependencies, env vars, migrations or data.
- Off-site steps the code cannot do: verify the domain in Google Search Console, submit the sitemap, request indexing, and earn links from the leagues' and emcees' pages. They are listed in design.md.
