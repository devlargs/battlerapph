# Proposal

## Why

Fans correct lyrics, facts and profiles, but nobody else can see who did it. A public page per user, linked from the pages they helped update, gives them credit. What they sent so far was sent privately, so each user decides whether to share it.

## What Changes

- New public page `/user/:username` with the feedback that user sent: what it was about, the text, the date and its status. Withdrawn items are left out.
- New "Privacy" section in account settings with a "Show my feedback publicly" switch, off until the user turns it on. While it is off, `/user/:username` says the user keeps their feedback private.
- Battle, emcee, event, venue, league and tournament pages end with "Last updated by: `<username>`", linking to that user's page. Superadmins are skipped, and a fan is credited only while their feedback is public.
- Usernames become unique regardless of capitals, because the site's addresses are lowercase.
- The privacy policy says what the switch does.

Two current rules change: feedback is no longer always limited to its author and admins, and others may now see a user's feedback when that user shares it.

Out of scope: the mobile app; bylines on list, home and text pages (they have no single record); showing reviews or annotations on the user page; an edit history.

## Capabilities

### New Capabilities

- `user-pages`: the public page of a user and the "Last updated by" credit that links to it.

### Modified Capabilities

- `content-permissions`: "Contacts and feedback are private" allows feedback its author shares.
- `user-accounts`: "Profile privacy and edits" and "Taken username fallback" change; the Privacy section is added.
- `legal-pages`: the privacy policy covers shared feedback, with a new date.

## Impact

- `supabase`: one migration (`profiles.show_feedback`, a case-insensitive unique index on usernames, `generate_username`, `web_user_feedback`, `web_last_updated_by`), applied to the remote project before the website is deployed.
- `packages/data`: profile field and setter, queries and query options.
- `apps/web`: new route, settings section, six detail pages, privacy policy.
- `tools`: a migration check.
