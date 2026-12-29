# Design

## Context

`AddBattlesModal` already has `addEmcee(alias)`: `saveEmcee({ alias, isComplete: false })`,
which adds the emcee to the cached directory. Rows match names on render, so a
new emcee is picked up everywhere without touching the drafts.

## Goals / Non-Goals

**Goals:** one click (plus a confirmation) to create every unknown name.

**Non-Goals:** editing names before creating them, filling other emcee details,
a database RPC for bulk insert.

## Decisions

- A pure `unknownNames(drafts, matchEmcees)` in `lib/lineup.ts` collects typed
  names with no match, deduplicated by the same normalisation the matcher uses
  (first spelling wins), in list order. Names that fit several emcees are left
  out, as the single button leaves them out.
- Creation is sequential with `saveEmceeAsync`, not one insert: it reuses the
  existing path (directory cache update, RLS, error mapping) and lets one
  refusal not stop the rest. Lineups are small (tens of names).
- Confirmation uses `modals.openConfirmModal` (already used in the console),
  listing the names.
- While running, `addingEmcee` is set so the single buttons are disabled, and
  the bulk button shows loading; the Create button is disabled too.
- Failures are reported in one error toast naming each refused alias with its reason.

## Risks / Trade-offs

- A typo in the pasted text becomes an emcee; the confirmation listing the
  names is the guard, and the emcee can be deleted on the Emcees page.
