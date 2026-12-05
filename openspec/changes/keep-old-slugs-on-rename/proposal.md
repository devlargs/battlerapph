# Proposal

## Why

Renaming an emcee, battle, event or venue regenerates its slug, and nothing remembers the old one. Every link already shared or indexed under the old address then shows a not-found page. Renames must not break existing addresses.

## What Changes

- When a record's slug changes, the old slug is kept as a former slug of that record.
- Public detail lookups (battles, emcees, events, locations) also match former slugs, after ids and current slugs.
- A public page opened with a former slug redirects permanently to the record's current address, keeping the rest of the URL (for example `?t=` on battles and the `/watch` suffix).
- After a rename, the admin console also asks the site to refresh the old address.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-identity`: lookups accept former slugs, and renamed records keep their old addresses working through a redirect.

## Impact

- New migration: a former-slugs table, a trigger that records the old slug on change, updated `web_battle_detail`, `web_emcee_detail`, `web_event_detail` and `web_location_detail`; checks in `tools/src/migration-checks/web.mjs`.
- `apps/web` detail and watch routes: redirect when the address used is a former slug.
- `apps/admin` save flows for emcees, battles, events, locations and leagues: refresh the old path after a rename.
