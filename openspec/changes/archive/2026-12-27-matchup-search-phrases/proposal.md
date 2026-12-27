# Proposal

## Why

People look for a battle by typing "Emcee A vs Emcee B lyrics" or "… verses", on Google and in the site's own search. Checked on the live site on 2026-12-27:

- Battle pages lead with "lyrics" but never say "verses" in the title, description or lyrics heading.
- The site's own search mostly misses these phrases. For 60 random battles the right one came first for 59 when typed as named, but for 5 with the emcees swapped, 40 with "lyrics" added and 33 with "verses" added.

## What Changes

- Battle page titles say "Lyrics & Verses" when it fits, and the description and the lyrics heading name both.
- The description stops repeating the match-up when the battle's name already has it plus something else ("Loonie vs Zaito pt. 1 (Loonie vs Zaito)").
- Battle search puts the battle between the named emcees first, in any order and with extra words around the names, and ignores words that describe what is wanted ("lyrics", "verses", "rap battle").
- The search box also finds emcees and events when such words are added ("loonie lyrics").

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: "Battle search snippet", "Battle description match-up".
- `battle-detail`: heading of the lyrics.
- `battle-browsing`: "Matching and ranking".
- `site-search`: phrases with describing words.

## Impact

- `apps/web`: battle titles, descriptions and lyrics heading, tests, `CHANGELOG.md`.
- `supabase`: one migration replacing `web_search_battles` and `web_omnisearch`, a migration check, `CHANGELOG.md`. The mobile app gets the better search with no release.
- No dependency or environment variable.
