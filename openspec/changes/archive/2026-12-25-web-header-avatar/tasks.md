# Tasks

## 1. Initials helper

- [x] 1.1 Add `accountInitials({ firstName, lastName, email })` to `packages/utils` (two name letters, else one, else the email's first letter, upper-cased) with unit tests; verify with `npx turbo run test --filter=@battlerapph/utils`

## 2. Header avatar

- [x] 2.1 Expose the profile picture and initials on the nav user in `useAppAuth`; verify with `npm run typecheck`
- [x] 2.2 Add an avatar component (picture, initials fallback, fallback on load error) with a component test covering picture, initials and load failure
- [x] 2.3 Replace the username text in the desktop header and the small-screen menu of `Navigation.tsx` with the avatar, linking to account settings with the accessible name "Account settings"; verify by test or by reading the rendered markup
- [x] 2.4 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`

## 3. Verification

- [x] 3.1 `npm run test` and `npm run typecheck` pass from the repo root
