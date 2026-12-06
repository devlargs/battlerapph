# Proposal

## Why

Event dates are stored as midnight Philippine time (185 of 188 events in production are `…T16:00:00Z`), but the shared date helpers format them in UTC (`YYYY-MM-DD` lists) or in the runtime's time zone (`Mar 05, 2026` on detail pages). So every list shows the day before the event, the server (Railway, UTC) and Philippine browsers render different detail dates, and React reports hydration mismatches (GitHub issue #22). The featured month already follows Philippine time; dates should too.

## What Changes

- Short display dates (`Mar 10, 2024`) are the calendar day in Philippine time, whatever the device or server time zone.
- ISO calendar dates (`2024-03-10`) are the calendar day in Philippine time instead of UTC. **BREAKING** for that helper's contract (it was specified as UTC), but it fixes every displayed event date.
- Month labels (`March 2026`) no longer depend on the device time zone.
- The year shown in event and battle SEO titles, and the event's structured-data start date, follow the Philippine calendar day.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shared-utils`: the short display date and the ISO calendar date are given in Philippine time (UTC+8) instead of the device time zone / UTC.

## Impact

- `packages/utils/src/time.ts` (`formatShortDate`, `formatIsoDate`, `formatMonthYearLabel`) and its tests.
- `apps/web/src/lib/seo/battle-seo.ts` and `apps/web/src/routes/_app/events/$eventId.tsx` (year from the event date), and `apps/web/src/lib/seo/entity-json-ld.ts` (event `startDate`).
- Callers in `apps/web` (event, battle, emcee, venue and home pages) pick up the fix without code changes.
- Changelog line in `apps/web/CHANGELOG.md`; the admin only uses the month label, whose output does not change.
- No database change.
