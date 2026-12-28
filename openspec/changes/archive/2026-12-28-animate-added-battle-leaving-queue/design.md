# Design

## Context

`AddBattlesModal` removes a draft from the `useAddBattles` store as soon as `onResult` reports success. The admin has no motion library.

## Goals / Non-Goals

**Goals:** make it clear that a battle was saved, and keep the list steady as rows leave.

**Non-Goals:** animating manual removal or rows being added.

## Decisions

- CSS keyframes in a module, not a new dependency.
- The draft stays in the store until its animation ends, and the form tracks which keys are created. The removal runs on a timer, not `animationend`, so it still happens if the window is unmounted or animations do not run.
- `save` waits for all those timers before it ends the saving state. A created battle is therefore never in the list while Create is usable, so it cannot be saved twice.
- The row's space closes with `grid-template-rows` and a negative margin equal to the list gap. This animates layout, which is normally avoided, but transforms alone cannot shrink the scrolling window, and only a short list is affected.
- The event's battles are not refetched while saving. Otherwise a main event just created would appear as the event's current one while its own row is leaving.

## Risks / Trade-offs

- The window closes about 0.7 seconds later than before, after the last battle.
