# Design

## Context

Titles, canonical addresses, video data, sitemap and server-rendered lyrics are already in place, and production is indexable. What is left on the page is the word "verses". Site search compares the whole query to a name as one string, so a swapped order or an extra word lowers the similarity below other battles of the same emcee, which then win on views.

## Decisions

- **"Lyrics & Verses" only when the full title still fits in 65 characters.** League, event and year tell rematches apart and are worth more than a synonym. When it does not fit, today's shortening order applies unchanged.
- **No page per phrase and no keyword list.** Near-identical pages for "lyrics", "verses" and "B vs A" would be doorway pages and compete with each other. One address per battle stays.
- **Rank by the emcees named.** When every word of every participant's alias is in the query, the battle goes above all others, more alias words first (a 2v2 above a 1v1 of two of its emcees), then a battle whose full name was typed. This needs no parsing of "vs" and tolerates any extra word.
- **Then battles containing every typed word, then battles close to each side of a "vs".** The last covers misspelled aliases. Existing ranks follow, so nothing found before is lost.
- **Describing words are removed only from the text compared**, and kept when nothing else was typed. The query as typed is still tried first, so a battle really called "… Verses" is found. No alias or battle name on record holds one of these words.
- **Verse line search is untouched**: there the words are lyrics.

## Risks

- Rankings on Google cannot be promised or verified from here. A new domain also needs Search Console, time and links from other sites; those are the owner's.
- More work per search: about 1,500 battles are scored per call. Measure on production after applying; the 1 second limit in `site-search` applies.
