# Proposal

## Why

Issue #42: the emcees list gives searchers and crawlers little to go on. Cards show a name and a view count but no record, the alphabetical list has no letter links, and the title uses "roster" without naming FlipTop. The most-viewed order shares its canonical address with the alphabetical one.

## What Changes

- New letter pages, `/emcees?letter=a`, list the emcees whose alias starts with that letter. Aliases starting with a digit or symbol are at `/emcees?letter=other`. The list links to each letter that has emcees, and the sitemap lists them.
- Each card shows the emcee's record ("12 wins, 5 losses"), number of battles and hometown when recorded.
- New titles, and descriptions with the real number of emcees and, from page 2, the page number.
- `/emcees?sort=views_desc` gets its own canonical address, title and sitemap entry. The sort choices become links. The Z → A order is no longer indexed.
- The structured-data list names each emcee.
- Social links on cards are marked `nofollow`. They stay normal on the profile.

Already fixed and out of scope: numbered pagination and Home › Emcees breadcrumbs (#39), and alternative text and dimensions for card pictures. Moving hotlinked pictures stays with #34. No emcee has a hometown recorded today, so that line appears as hometowns are added. The default order stays A → Z.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the `letter` parameter, letter links, sort links and what a card shows.
- `seo-and-sitemap`: which emcee lists are indexed, their addresses, titles, descriptions and structured data, and the sitemap's pages file.

## Impact

- `supabase`: one migration. `web_search_emcees` takes an optional letter and returns record, battle count and hometown; a new `web_emcee_letters` lists the letters. With checks.
- `packages/data`: types, query and query options. The mobile app shares the search but does not change.
- `apps/web`: emcees route, search parameters, SEO helpers, sitemap, `Emcees` and a new letter links component.
- No new dependency or environment variable. The migration goes out before the website build that calls it.
