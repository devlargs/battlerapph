# Proposal

## Why

GitHub issue #38. Searching Google for "battle rap ph", "battle rap philippines" or "fliptop lyrics" does not surface the home page. The site is crawlable, but its strongest page never says what it is:

- Its only H1 is this month's featured match-up, extracted as one word ("Si7ickvsIvar") and different every month.
- The title and description name neither FlipTop nor lyrics next to a name, and "Battle Rap Philippines" appears nowhere.
- The roster always links the alphabetically first emcees, never the ones people look for.
- The Organization and WebSite structured data give only a name, address and logo, with no identifier other pages can point at.

## What Changes

- The home page opens with a fixed statement: the H1 "Philippine battle rap lyrics and transcripts" and two or three sentences naming Battle Rap PH, Battle Rap Philippines and FlipTop, with the live battle and emcee counts and roughly how many lines are transcribed. The featured match-up becomes an H2 with real spaces around "vs".
- Title becomes "Battle Rap PH | FlipTop Lyrics, Transcripts & Archive" (53 characters). The description names Battle Rap Philippines and FlipTop. Pages without their own title or description fall back to the same ones.
- The roster shows the 16 most viewed emcees with pictures, in the server HTML too.
- Organisation and website structured data move into one graph with stable ids, and gain a description, alternate names and languages. A battle video's publisher points at the organisation's id.
- The site stats also return an estimated number of transcribed lines.
- The footer's description names Battle Rap Philippines.

Already fixed elsewhere: the league label links to the league page (#37), and the featured picture has its size and load priority (#34).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: adds "Brand search signals"; extends "Organisation logo".
- `home-page`: adds "Site statement"; "Other previews" picks the most viewed emcees.

## Impact

- `apps/web`: home route, root route, `config/site.ts`, `lib/seo/json-ld.ts`, new `lib/home-intro.ts`, `components/Home.tsx`, `components/AppShell.tsx`, `public/manifest.json`.
- `packages/data`: `SiteStats` gains `lines`.
- `supabase`: one migration replacing `web_site_stats()`; it only adds a field.
- No new dependencies or env vars.
