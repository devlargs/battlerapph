## Why

Tournament results are in the archive, but the emcees who earned them show no trace of it: only Aklas carries a hand-typed "🏆 Isabuhay 2013 Champion". Typing accolades by hand for every tournament is slow and drifts from the brackets.

## What Changes

- Deciding a tournament's final or a semifinal adds an accolade to the emcees it places: "🏆 <Tournament> Champion", "🥈 <Tournament> Finalist", "🥉 <Tournament> Semi-Finalist".
- Those accolades follow the bracket: changing or clearing a result, renaming the tournament or deleting it updates them. Other accolades are never touched.
- Every tournament already decided gives its accolades once, now.
- The website's emcee profile shows accolades as badges under the emcee's name instead of a list in the side column.

Not included: the mobile app's accolade list (it shows the new accolades as text already), and suggesting accolades from the website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tournament-brackets`: results give and take back accolades.
- `emcee-profiles`: accolades are shown as badges.

## Impact

- `supabase/`: one migration (functions, triggers, backfill of `emcees.accolades`), a check in `tools/src/migration-checks/`.
- `apps/admin`: saving a match or a tournament, or deleting one, also refreshes cached emcees.
- `apps/web`: `EmceeDetail.tsx`.
- No new dependency or environment variable.
