# Proposal

## Why

An admin can highlight the same emcee's name on many lines of a battle and add a
reference each time. One reference per emcee is enough for a battle, and nothing
tells the admin that the emcee was already referenced.

## What Changes

- An emcee can be referenced once in a battle's verses.
- Picking an emcee that another highlight of the battle already references shows
  an alert in the highlight reference form, naming the line, and the reference
  cannot be added or changed to that emcee.

Out of scope: league, battle, event, verse group and external references, and
removing repeated references that are already stored.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: one reference per emcee in a battle.

## Impact

- `apps/admin/src/pages/Verses`: the highlight reference form, the line row that
  renders it and `lib/references.ts`, with tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, API change, new dependency or website change.
