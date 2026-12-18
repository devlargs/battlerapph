# Proposal

## Why

The emcee name ticker under the featured battle picks one random page of the alphabetical emcee list, so a visit only ever shows names from one letter range (for example all P and R names). Most emcees never appear next to each other and many rarely appear at all. Every emcee should have a fair chance of being in the spotlight.

## What Changes

- The home page ticker shows a random sample of emcee names drawn from the whole roster, picked again on every visit.
- A new public read function returns a random sample of emcee names, and the shared data layer gets a query and query option for it.
- The home page stops paging through the alphabetical list for the ticker.

## Capabilities

### New Capabilities

### Modified Capabilities
- `home-page`: adds a requirement for the emcee name ticker, which draws its names at random from every emcee.

## Impact

- `supabase/supabase/migrations`: new function `web_random_emcees`, readable by anyone, plus a check in `tools/src/migration-checks`.
- `packages/data`: new query and query option.
- `apps/web/src/components/Home.tsx`: ticker uses the new query.
- The mobile app can reuse the same query later.
