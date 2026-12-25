# Proposal

## Why

The website header shows a signed-in visitor their username in a text box. A generated username such as "YSALARGO616" is hard to recognise and takes space; a round picture is the familiar sign of "this is your account".

## What Changes

- The signed-in header shows a circular avatar in place of the capitalised display name. It still links to account settings, and "Sign out" stays beside it.
- The avatar is the user's profile picture when they have one.
- With no picture (or one that fails to load), the avatar shows initials: the first letter of the first name and the first letter of the surname; with only one of the two names, that name's first letter; with no name, the first letter of the email.
- In the small-screen menu, the account row shows the same avatar beside the words "Account settings".
- The watch-mode settings panel keeps its "Signed in as <name>" line unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: the "Signed-in header" requirement changes from a capitalised display name to an avatar with a picture and initials fallback.

## Impact

- `apps/web`: `Navigation.tsx`, `useAppAuth.ts`, a new avatar component, `CHANGELOG.md`.
- `packages/utils`: a helper that works out the initials from first name, surname and email.
- No database change: `profiles.image` is already read with the signed-in profile. No new dependency.
