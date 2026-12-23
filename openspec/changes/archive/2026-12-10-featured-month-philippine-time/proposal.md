# Proposal

## Why

The "featured battle of the month" switches month on the database clock (UTC), so for Philippine visitors the new month's feature appears 8 hours late, and the admin's default month follows whatever time zone the admin's browser is in. The audience is in the Philippines, so the month should follow Philippine time (UTC+8).

## What Changes

- The home page's featured battle uses the current month in Philippine time.
- The admin "Set Featured Battle of the Month" dialog defaults to the current month in Philippine time, whatever the browser's time zone.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: the featured battle follows the Philippine calendar month instead of the database's.
- `battle-management`: the default month when featuring a battle is the Philippine calendar month.

## Impact

- New migration replacing `web_featured_battle` (default month computed in `Asia/Manila`) plus a check in `tools/src/migration-checks/web.mjs`.
- `apps/admin/src/api/featuredBattles.ts` (`currentMonthYear`).
- Changelog lines in `supabase/`, `apps/admin/` and `apps/web/` (the site's behaviour changes even though its code does not).
