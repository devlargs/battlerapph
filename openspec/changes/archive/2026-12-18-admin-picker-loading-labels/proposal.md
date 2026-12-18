# Proposal

## Why

When an admin opens a battle to update it, the emcee picker briefly shows the raw ids of the selected emcees (`emc_…`) as chips until their names load, then swaps them for names. The flicker looks broken and exposes internal ids.

## What Changes

- The admin search pickers (emcee multi-select, emcee single-select, judge single-select) show a loading state while the names of already-selected values are being fetched, instead of raw ids or a blank field.
- Once the names arrive, the picker shows them as usual; a selected value whose name cannot be loaded no longer stays stuck in loading.

## Capabilities

### New Capabilities

### Modified Capabilities
- `admin-content-lists`: edit drawers' search pickers never show raw ids for selected values; they show a loading state until the names load.

## Impact

- `apps/admin/src/components/@lib/select/AsyncMultiSelect`, `AsyncSelect`, `EmceeSelect`, `EmceeSingleSelect`, `JudgeSingleSelect`.
- Used by the battle form drawer, the verse reference fields and the judging modal. No API, data or dependency changes.
