# Proposal

## Why

An event has many battles (Write Off Way 3 has nine a day), and the Battles
page adds them one at a time: open the form, pick the event again, type the
name, search each emcee. Most of that is repeated for every battle.

## What Changes

- Superadmins get an **Add multiple** button beside Add on the Battles page.
- It opens one window: pick the event once, paste the lineup as text
  ("Plazma vs Nasha", one battle per line), and every line becomes a battle
  with its format, emcees and name filled in.
- Each battle then needs one click for its winner (or Promo), and can take a
  YouTube link. Without a link it is saved as having no video yet.
- Battles can also be added one by one in the same window, without pasting.
- All of them are created with one button. A battle that fails stays in the
  window with its reason; the others are saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: superadmins can create many battles of one event at once.

## Impact

- `apps/admin`: the Battles page, `PageHeader`, `src/api/battles.ts`,
  `src/api/emcees.ts`.
- No migration, dependency or environment variable.
- Out of scope: reading the lineup from a poster picture, setting the main
  event (done from the Events page), parts of a battle, saving undecided
  battles (a non-promo battle still needs its winner).
