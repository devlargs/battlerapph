# Proposal

## Why

An emcee's record (for example Tipsy D's 22–8 on their profile) currently adds up every counted battle: one-on-one, 2 vs 2, Royal Rumbles and any league. The record should mean one thing: the emcee's one-on-one record in the FlipTop league. Wins in team battles, rumbles and other leagues will get their own section later.

## What Changes

- An emcee's record (wins–losses) and win rate count only one-on-one battles held in the FlipTop league (the league with slug `fliptop`). This applies wherever the record shows: the emcee profile, emcee cards and lists, the emcee cards on a battle page (including the "1v1 record" in a Royal Rumble), and the admin console's emcee list.
- Battles from other leagues, team battles (2 vs 2, 3 vs 3, 5 vs 5) and Royal Rumbles no longer add to that record.
- Unchanged: the team record on a team battle page, the W/L marker on each row of an emcee's battle history, and the per-league and per-format stats breakdown.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-records`: the emcee record and win rate count only FlipTop one-on-one battles.
- `battle-detail`: the one-on-one record on a battle page counts only FlipTop one-on-one battles.

## Impact

- New Supabase migration replacing `emcee_records` and `web_battle_detail` (the `emcees` record field). No app code change is needed: the web, the shared data package and the admin read the same fields.
- Migration check in `tools/src/migration-checks/`.
- Changelogs: supabase, web.
