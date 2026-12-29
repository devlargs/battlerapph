# Proposal

## Why

People pick capitals in their username on purpose, such as "myUsernameXD" or "devlargs". The site stores what they typed but shows it in all capitals on their page, on battle reviews and under annotations, so nobody can see how the name is really written.

## What Changes

- Every place on the website that shows a username shows it exactly as its owner typed it.
- Addresses of user pages stay lowercase, and two usernames still cannot differ only by capitals.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `user-accounts`: a username is always shown with the capitals its owner chose

## Impact

- `apps/web`: user page heading, battle reviews, both annotation lists, the signed-in name in watch mode's settings, tests, `CHANGELOG.md`
- The admin console and the mobile app already show usernames as typed
- No new dependency, environment variable or migration
