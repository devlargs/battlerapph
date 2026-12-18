# Proposal

## Why

An emcee's profile only shows their FlipTop one-on-one record. Many emcees also battle in dos por dos, 3v3, 5v5 and Royal Rumbles, and in other leagues, and those results are invisible on the profile even though the archive records them.

## What Changes

- Add a "Records by format" section to the emcee profile: an Overall row (every format, every league) followed by one row per battle format the emcee has decided battles in (1v1, 2v2, 3v3, 5v5, Royal Rumble), each with wins, losses and win rate.
- Add a league filter to that section ("All leagues" by default, then every league the emcee battled in) that narrows every row to that league.
- The records follow the same counting rules as the existing record: promo battles and battles without a recorded winner are left out, and a battle uploaded in parts counts once.
- The existing FlipTop 1v1 record in the career strip stays as it is.
- Add a shared, platform-neutral helper that derives these records from the emcee's battle list so the mobile app can reuse it.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `emcee-profiles`: adds the per-format records section with its league filter.

## Impact

- `packages/data`: new pure helper that groups an emcee's battles into per-format records, with tests.
- `apps/web`: `EmceeDetail` gets the new section; web `CHANGELOG.md` entry.
- No migration: the emcee's battle list already carries format, league, promo flag and winners.
