# Proposal

## Why

The header avatar jumps straight to one long settings page that mixes the account, preferences and feedback. People cannot change their picture, username or password there. Google Play also asks for a web address where someone can delete their account without the app, and today that section is invisible until you sign in.

## What Changes

- Pressing the header avatar opens a menu with "Account Settings", "Preferences" and "Feedbacks" instead of going to settings. "Sign out" stays beside it. The small-screen menu lists the same three links.
- The one settings page becomes three:
  - `/account/settings`: picture, username, password, delete account
  - `/account/preferences`: theme, hide results, feedback privacy
  - `/account/feedbacks`: the feedback the user sent
- A signed-in user can upload or remove their profile picture, change their username, and change their password after giving the current one. Accounts that sign in with Google have no password here and are told so.
- `/account/settings#delete-account` is a stable address for account deletion, for the app stores. Signed out, it explains how to delete an account and what is removed or kept, and offers to log in.
- New usernames, at sign-up and when changed, must be 3 to 30 letters, digits, dots, dashes or underscores. Existing usernames stay as they are.
- Deleting an account also deletes its uploaded pictures.
- The privacy policy mentions the picture and links people to self-service deletion.

This brings back a storage place for users' pictures, removed on 2026-12-06 because nothing used it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: header menu, three account pages, picture, username and password changes, the public deletion address
- `legal-pages`: the policy covers the picture and self-service deletion

## Impact

- `supabase/`: migration for the `avatars` bucket, its policies and the username rule, a migration check, `delete-account` and `admin-users` redeployed
- `packages/data`, `packages/utils`: profile and password calls, the username rule
- `apps/web`: header, account pages, sign-up form, links to the feedback list, privacy text
- The planned change `spoiler-mode` is updated to name the preferences page
- No new dependency or environment variable
