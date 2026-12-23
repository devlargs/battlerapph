# Proposal

## Why

The short description on each card in the web emcees directory is nearly always the same generated sentence ("Sinio is a FlipTop Central Luzon division emcee from …"). It says nothing new, is cut off after two lines, and makes the cards look templated.

## What Changes

- Emcee cards on `/emcees` no longer show the short description. A card shows the picture, the alias, the total views and the social links.
- The emcee profile page (`/emcees/<id or slug>`) still shows the bio.
- Search does not change. A description match can still bring an emcee up, ranked after alias and name matches.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `emcee-profiles`: the "Directory cards" requirement drops the short description from the card.

## Impact

- `apps/web/src/components/Emcees.tsx` (card markup) and `apps/web/CHANGELOG.md`.
- No data, Supabase, admin or mobile app changes. The admin still edits descriptions.
