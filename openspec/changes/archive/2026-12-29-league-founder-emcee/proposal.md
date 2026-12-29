# Proposal

## Why

Some league founders are emcees too, such as Anygma of FlipTop, but the archive keeps the two records apart. And the league page never shows who founded the league: founders are only in its structured data.

## What Changes

- The admin's founder form can link a founder to an emcee, and the Founders list shows the linked emcee.
- The league page shows its founders with their picture, real name and social links. A founder who is an emcee links to their emcee page.
- The league's structured data gives each founder's emcee page, picture and social links.

Out of scope: a page per founder, a "founder of" note on the emcee page, and founders in the leagues list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `catalog-management`: a founder can be linked to an emcee
- `league-pages`: founders on the league page and in its structured data

## Impact

- `supabase`: one migration (`founders.emcee_id`, a new field in `web_league_detail`) and a check
- `apps/admin`: founder form, list and API
- `packages/data`: league type
- `apps/web`: league page and its structured data
- No dependency or environment variable
