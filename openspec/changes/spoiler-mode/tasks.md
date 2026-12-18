# Tasks

## 1. Database

- [ ] 1.1 Add a migration adding `profiles.hide_results boolean not null default false`
- [ ] 1.2 Add a check in `tools/src/migration-checks/` (e.g. `spoiler-mode.mjs`): default off; owner can turn it on; another user cannot change it; the role guard still blocks role changes in the same update
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared data package

- [ ] 2.1 Map `hide_results` to `hideResults` on the signed-in user's profile in `fetchOwnProfile` and add `updateHideResults(value)`, with a mapping test

## 3. Website

- [ ] 3.1 Add `use-hide-results` (account value when signed in, browser value otherwise, browser key kept in step, sign-in merge rule)
- [ ] 3.2 Use it in `AccountSettings.tsx` and reword "Preferences are stored in this browser." to say Hide results follows the account when signed in and the theme stays per browser
- [ ] 3.3 Mask community counts and judges' picks and comments in `BattleDetail.tsx` with a per-battle "Reveal results" control
- [ ] 3.4 Add a `fix:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "fix: the Hide results setting now actually hides results on battle pages and follows your account"

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Against the remote project: turn it on signed in, open a judged battle in another browser after signing in there, reveal, then open another battle
