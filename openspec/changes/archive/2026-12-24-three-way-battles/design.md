## Context

A battle's format is the Postgres enum `public.battle_type`. Every rule about counts goes through `battle_type_shape(type)` (participants and winners), which `save_battle` and `save_battle_judging` both read. `emcee_stats` walks `enum_range(null::battle_type)`, so a new value shows up there by itself. The clients get the format list from `BATTLE_TYPES` in `@battlerapph/utils`.

## Goals / Non-Goals

**Goals:** record three-way battles end to end (console save, judging, website display) with the same checks as the other formats.

**Non-Goals:** three-way tournaments (tournaments stay 1v1 and 2v2); counting three-way wins in the main FlipTop one-on-one record; community votes (that change is not built yet).

## Decisions

- **New enum value `ONE_VS_ONE_VS_ONE`, added `after 'ONE_VS_ONE'`.** Keeps the existing naming pattern and puts 1v1v1 next to 1v1 in `enum_range` order, matching `BATTLE_TYPES`. Alternative: treat a 3-emcee Royal Rumble as three-way — rejected, Royal Rumble is fixed at 5 and the label would be wrong.
- **Two migrations.** Postgres refuses to use an enum value in the transaction that added it, so `alter type ... add value` sits in its own file and the next file replaces `battle_type_shape` (3 participants, 1 winner).
- **Display like a Royal Rumble.** No sides exist, so `web_battle_detail` returns no `teams` (it only builds them for team formats); the battle page shows each emcee's "1v1 record"; profile opponents are every other emcee. In `packages/data`, `emceeBattleOpponents` and `battleEmceeGroups` treat `ONE_VS_ONE_VS_ONE` like `ROYAL_RUMBLE`.
- **Labels:** short "1v1v1", long "1 on 1 on 1 (3-way)" so the admin select reads clearly.
- **Judging modal label** comes from the emcee count; 3 emcees maps to "1v1v1" (votes already default to 1).

## Risks / Trade-offs

- [Enum values cannot be dropped] → Accepted; rollback would mean leaving the value unused.
- [Hosted DB applies files as separate transactions] → The split migration keeps it safe whether or not they run together in one session.
