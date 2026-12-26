# Proposal

## Why

The admin Battles list marks every battle without a YouTube link with a gray "No video yet" badge. The battle's name already shows the state: it is a blue link when the battle has a video and plain gray text when it has none. The badge repeats that signal and adds clutter to the Name column.

## What Changes

- The Battles list no longer shows the "No video yet" badge next to a battle's name. A battle with no video is shown by its name as plain text, as it is now.
- The "No video yet" filter in the Advanced filters panel stays as it is.
- The battle form's "No YouTube video yet" switch stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: the Battles list stops marking battles without a video with a "No video yet" badge, and the battle form's "no video yet" rule no longer requires that mark.

## Impact

- Admin console: `apps/admin/src/pages/Battles/components/BattlesTable.tsx` (the Name column badge).
- Admin tests: none assert the badge; the existing "No video yet" filter tests target the switch.
- No database, API or website change. The public website's own "No video yet" text is unaffected.
