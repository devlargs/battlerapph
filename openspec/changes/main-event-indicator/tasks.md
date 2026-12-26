# Tasks

## 1. Data

- [ ] 1.1 Add a migration that returns `isMainEvent` from `web_battle_card`, read from part 1, with a line in `supabase/CHANGELOG.md`; verify with new checks in `tools/src/migration-checks/event-main-event.mjs` for the event list, the battle page and a later part
- [ ] 1.2 Add `isMainEvent` to the battle types in `packages/data`; verify with the typecheck
- [ ] 1.3 Apply the migration to the hosted project; verify `web_event_battles` returns the field there

## 2. Website

- [ ] 2.1 Label the main event in the event page lineup, with a line in `apps/web/CHANGELOG.md`; verify with a component test for the label, the unchanged order and an event without a main event
- [ ] 2.2 Label a main event battle in the battle page header; verify in the served page

## 3. Checks

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass
- [ ] 3.2 Look at both pages at phone and desktop widths; the label does not overflow
