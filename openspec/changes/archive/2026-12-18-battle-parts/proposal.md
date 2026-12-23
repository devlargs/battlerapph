# Proposal

## Why

In FlipTop's early days (2010–2011) one battle was often uploaded as two YouTube videos, "pt. 1" and "pt. 2". Each video is its own battle row, so the same battle is listed twice in an emcee's history, counted twice in battle totals, has its views split across the two rows, and would count twice in a win–loss record if a winner were set on both. There are 11 such pairs today (Loonie vs Zaito, Loonie vs Gap, Dello vs Target, …). These must count as one battle. Rematches stay separate: Lhipkram vs Jonas (Bwelta Balentong 5, 2018) and Lhipkram vs Jonas 2 (Unibersikulo 9, 2021) are two battles.

## What Changes

- A battle can be marked as a **part** of another battle (its main battle, part 1), with a part number (2, 3, …). Each part keeps its own video, transcript, annotations and YouTube stats.
- The **event date is the source of truth** for parts: a part must be in the same event, on the same event date, as its main battle. The same emcees in another event or on another date are a rematch, which is a separate battle.
- This is meant for early split uploads only. The spec says so, and nothing links battles automatically except the one-off backfill of the 11 known pairs.
- The result lives on the main battle only. A part cannot have a winner, and parts never count toward records.
- Emcee battle history, event battle lists, battle browsing and search, home lists and the site's battle count list or count each battle once (the main battle). Views on those lists are the total across all parts.
- The battle page shows Part 1 / Part 2 navigation. A part's page shows the main battle's result.
- In the admin console, a battle form can link a battle to its main battle with a part number. The winner field is hidden for parts.
- Migration: new `battles.part_of` and `battles.part_number` columns with checks, updated web functions and `save_battle`, and a backfill that links the 11 pairs.

## Capabilities

### New Capabilities
- `battle-parts`: what a battle part is (early split uploads, not rematches), the same-event and same-date rule, where the result lives, how parts are listed and counted, and how admins link them.

### Modified Capabilities
- `battle-records`: battle parts never count toward records.
- `emcee-profiles`: battle history and profile stats list each battle once, with views totalled across its parts.

## Impact

- `supabase/supabase/migrations`: a new migration (columns, trigger, `battle_records` view, `save_battle`, `web_battle_card`, `web_battle_hit`, `web_battle_detail`, `web_emcee_battles`, `web_event_battles`, `web_recent_battles`, `web_search_battles`, `web_site_stats`, column grants, backfill). It is applied to the hosted project.
- `tools/src/migration-checks/battle-parts.mjs`: a new check.
- `packages/data`: battle types gain `partNumber`, `partOf` and `parts`.
- `apps/web`: part navigation on the battle page.
- `apps/admin`: battle form, API mapping, database types and error messages.
