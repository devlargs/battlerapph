# Proposal

## Why

On the web emcees directory only the emcee's name opens their profile. Visitors click the picture, the description or the empty part of the card and nothing happens, so the card feels broken.

## What Changes

- The whole emcee card on `/emcees` (picture, name, description and the empty space) opens the emcee's profile.
- The Twitter/X, Instagram and YouTube buttons on a card keep opening their own link in a new tab and do not open the profile.
- Cards keep their hover and keyboard-focus look; the card stays one link for keyboard and screen-reader users, named after the emcee.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `emcee-profiles`: the "Directory cards" requirement now says the whole card opens the profile and that social links on the card open only their own link.

## Impact

- `apps/web/src/components/Emcees.tsx` (card markup) and `apps/web/CHANGELOG.md`.
- No data, API, Supabase or mobile app changes.
