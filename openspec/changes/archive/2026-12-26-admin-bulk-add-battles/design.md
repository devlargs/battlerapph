# Design

## Context

`save_battle` creates one battle and holds every rule (counts, winners, unique
name, links). `saveBattle` in the console wraps it and stores the thumbnail and
YouTube totals through an edge function.

## Goals / Non-Goals

- Goal: a nine-battle card takes one paste, nine winner clicks and one save.
- Non-goal: new database rules. Creating a battle is already open to admins, so
  "superadmin only" is a console rule for this button, not a new permission.

## Decisions

- **Call `saveBattle` once per battle, in order.** An all-or-nothing RPC would
  lose a whole card to one taken name, and thumbnails need a call per battle
  anyway. Saved battles leave the list, so saving again retries only the rest
  and cannot create a battle twice (a taken name is refused).
- **Match names in the browser.** The console loads every emcee's alias and
  other aliases (about 460) once. Exact alias wins, then the alias ignoring
  case, spaces and punctuation, then other aliases. A name that fits two emcees
  is left for the admin to pick.
- **Keep the pasted text on the battle, resolve it on render.** After a missing
  emcee is added on the Emcees page, the battle picks it up by itself. For the
  same reason the list lives in a store, so closing the window or changing page
  keeps it until reload.
- **Winner is a side, not a list of emcees.** Radio chips, one per side plus
  Promo, give the right winner count for every format by construction.
- **Lines that are not battles stay in the text box** with a message, so nothing
  pasted disappears silently.
- **Visuals follow the console**: stock Mantine controls and theme colours, no
  new styles.

## Risks / Trade-offs

- Closing the browser mid-save leaves some battles saved. They show on the
  Battles page and the rest can be added again.
