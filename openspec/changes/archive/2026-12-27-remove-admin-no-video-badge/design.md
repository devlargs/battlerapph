# Design

## Approach

Delete the conditional `Badge` ("No video yet") from the Name column render in `apps/admin/src/pages/Battles/components/BattlesTable.tsx`. The name already switches on the same condition: `BattleNameLink` renders a link when the battle has a YouTube URL or id, and plain text otherwise. Nothing else in the row, the filter, the form or the data layer changes.

## Decisions

- Remove the badge rather than hide it behind a prop: there is no other caller that needs it.
- Keep the `noVideoFilter` and its switch. They filter on the data, not on the badge.
- Leave `Badge` and `Tooltip` imports in use: they are still used by the Part badge and the emcee badges.

## Verification

- `npm run typecheck` and the admin tests (`npm run vitest -w battlerapph-admin`) must pass.
- Confirm by reading that no admin test asserts the badge text. The existing `No video yet` matches in `Battles/index.test.tsx` target the filter switch label.
