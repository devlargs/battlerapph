# Proposal

## Why

The page at `/user/<username>` shows only the name as text, so it does not look like a person's page. The header already shows each signed-in user their own avatar; visitors should see the same avatar on the user's public page.

## What Changes

- The user page header shows a large round avatar beside the username: the user's profile picture, or their initials when they have no picture or it fails to load.
- Initials follow the header's rule (first letter of first name and surname, or of the one that is set). When neither name is set, the page uses the first letter of the username, because the email is never public.
- `web_user_feedback` also returns the user's picture, first name and surname. User accounts already let anyone see these.

## Capabilities

### New Capabilities

### Modified Capabilities
- `user-pages`: adds a requirement for the avatar on the public user page.

## Impact

- New migration replacing `public.web_user_feedback`, plus a migration check.
- `packages/data` `UserFeedback` type gains `image`, `firstName`, `lastName`.
- `apps/web` `UserPage` header uses the existing `UserAvatar` component (large size).
- The page stays `noindex`, so nothing about search changes.
