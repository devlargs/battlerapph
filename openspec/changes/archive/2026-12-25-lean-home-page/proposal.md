# Proposal

## Why

An uncached home page waits one extra database round trip, embeds 78 KB of data of which it shows about a third, and preloads a font its headline does not use (issue #62).

## What Changes

- The featured battle is requested together with the other five home queries instead of before them.
- The home page asks for exactly what it shows: 8 battles, 6 events and 16 emcees. Today it asks for 24, 24 and 60.
- Emcee search can return only emcees with a picture, so the page no longer needs a pool of 60 to filter in the browser, and the page keeps only the emcee fields it shows.
- The home page also preloads Barlow Condensed 800, the weight of its headline, logo and featured battle.
- The home page spec says 3 latest events, but the page shows 6. The spec is corrected; the page keeps 6.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: the number of latest events is corrected, and a new requirement limits the data the page carries and how its queries start.
- `page-loading`: the preloaded headline weight is the one that page's own headline uses, with a home page scenario.

## Impact

- `supabase`: one migration adding an optional argument to `web_search_emcees`.
- `packages/data`: optional limits for the battle and event searches, a picture filter for the emcee search, and a light list of the most viewed emcees.
- `apps/web`: the home route and component.
- `apps/mobile` uses `HOME_ROSTER_POOL` with its own sort, so the constant and the app's results stay as they are.
