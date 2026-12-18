# Proposal

## Why

When an admin edits a battle in the console (for example to set its winners), they often need to watch the battle to find out who won. Today they have to open the update drawer, copy a YouTube link and paste it into a new tab.

## What Changes

- In the admin Battles list, each battle's name becomes a link to the battle's first YouTube video, opening in a new browser tab.
- A battle with no readable video link keeps its name as plain text.
- Nothing else in the list changes (sorting, search, filters, actions).

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the Battle list requirement adds that the name links to the battle's first video in a new tab.

## Impact

- `apps/admin/src/pages/Battles/components/BattlesTable.tsx` (name column render).
- New unit test for the name cell; `apps/admin/CHANGELOG.md` entry.
- No database, API or website changes.
