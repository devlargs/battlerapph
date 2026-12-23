# Proposal

## Why

Account settings has a "Hide results" switch ("Community verdicts, judge scores, and battle outcomes stay hidden until you choose to reveal them"). Turning it on stores a flag in the browser and shows "Spoiler mode is on. Results are masked on battle pages", but nothing reads the flag: battle pages show everything as before. The setting is also not tied to the account, so it does not follow a signed-in user to another device or the mobile app.

## What Changes

- New `hide_results` column on `profiles` (default off), editable by the profile's owner.
- Signed-in users' choice is saved to their account; signed-out visitors' choice stays in the browser as today. On sign-in, a browser choice of "on" is copied to the account if the account is off.
- With spoiler mode on, a battle page masks the community vote counts and split, and the judges' picks and comments, behind a "Reveal results" control that applies to that battle until the page is left. Voting, the visitor's own scorecard and reviews stay usable.
- The settings note "Preferences are stored in this browser." is reworded to say which preferences follow the account.
- **Not included:** hiding career records (wins and losses) on emcee pages, or hiding results in lists and search.

## Capabilities

### Modified Capabilities

- `user-accounts`: the account settings page gains the spoiler setting and where it is stored.
- `battle-detail`: results are masked when spoiler mode is on.

## Impact

- `supabase/`: one migration adding `profiles.hide_results`, a check in `tools/src/migration-checks/`, `supabase/CHANGELOG.md`.
- `packages/data`: `hideResults` on the signed-in user's profile and an `updateHideResults` write.
- `apps/web`: `AccountSettings.tsx`, a `use-hide-results` hook, `BattleDetail.tsx`, `CHANGELOG.md`.
- Works with or without `battle-community-votes`; once that lands, the masked counts are the real ones.
