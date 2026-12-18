# Design

## Context

`battle_emcees` stores `position` (alphabetical, not by team) and `is_winner`; there is no side or team column. `web_battle_detail` gives each emcee `wins`/`losses` from `emcee_records`, which counts every format. `battle_records` (view) is the source for every record: non-promo battles with a winner. FlipTop is the only league, so no league filter is needed.

## Goals / Non-Goals

**Goals:** format-appropriate records on the battle page (web and mobile) from one RPC; never invent a pairing.

**Non-Goals:** storing teams or sides; changing the emcee profile's overall record or `emcee_records`/`emcee_stats`; parsing teams from battle names.

## Decisions

- **Server computes records.** A new migration replaces `web_battle_detail`. Each emcee's `wins`/`losses` is counted from `battle_records` with `battle_type = 'ONE_VS_ONE'`. A new `teams` field is `[{ emceeIds, wins, losses }]` for team formats with a winner, else `null`. Sides group `battle_emcees` by `is_winner`, ordered by each side's lowest `position` (so the winner is not always first). A side's record counts battles of the same type where the side's emcees all appear (`count = cardinality`) and share one `winner` value. Alternative: fetching each emcee's battle history client-side and computing there; rejected as heavier and duplicated across web and mobile.
- **One shared grouping rule.** `battleEmceeGroups(battle)` in `packages/data` returns the groups to render, each with its emcees and an optional `{ label, wins, losses }`: one-on-one → one group per emcee, "Record"; team with `teams` → the two sides, "Team record"; team without → one group per emcee, no record; Royal Rumble → one group per emcee, "1v1 record". Two groups render as Head to head; more render as an "Emcees" grid. Web and mobile both use it.
- **Overlap with `battle-page-team-matchups`.** That change's task 1.2 and its Emcee cards delta move here; its other tasks (heading, vote, scorecard, cards, SEO) stay there.

## Risks / Trade-offs

- [Most team battles have no recorded result (64 of 75 2 vs 2s), so they show no record] → correct until sides are stored; recording winners in the admin fills them in.
- [Records include the battle being viewed, so they can hint at the result with Hide results on] → already true of the old overall record; the spoiler-mode change keeps records out of scope.

## Migration Plan

Apply the migration to the remote project with `supabase db push`; it only replaces a read function, so rollback is re-applying the previous definition.
