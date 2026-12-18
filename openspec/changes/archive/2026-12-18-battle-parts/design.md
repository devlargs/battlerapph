# Design

## Context

Each battle row has one video's transcript (`verses` timestamps, `battle_lines`, `lyric_words`), annotations, verse groups and YouTube stats. `battles.youtube_video_urls` is already an array, but everything after it (the first-video derivations, watch mode, line ids) assumes one video per row. Participants and winners live in `battle_emcees`. Records come from the `battle_records` view (non-promo battles with a winner). The site reads battles only through `web_*` functions. `battle_emcees` has a column-level select grant that leaves out the lyric columns, so new `battles` columns must be granted. Admins write battles through `save_battle`, which requires exactly the type's winner count on a non-promo battle.

## Goals / Non-Goals

**Goals:**
- Link the rows of a split upload without touching transcripts, annotations or line ids.
- Enforce the part rules in the database, so no client can break them.
- Change only the web functions that list or count battles, plus the battle card and detail.

**Non-Goals:**
- Merging part rows into one row, or one transcript across videos.
- Detecting parts automatically after the one-off backfill.
- A hard year cutoff: the same-event, same-date rule already blocks rematches.
- Handling votes, scorecards and reviews (separate pending changes). They should target the main battle when built.

## Decisions

1. **Two columns on `battles`, not a group table.**
   - `part_of text references battles(id) on delete set null` and `part_number smallint check (part_number >= 2)`.
   - Both are null, or both are set. A unique index on `(part_of, part_number)` keeps part numbers unique per main battle.
   - The main battle (part 1) needs no marker: it is a battle that other rows point to.
   - Alternative considered: a `battle_groups` table. That adds a join everywhere for 11 pairs, with no benefit.
2. **Rules are enforced by a `before insert or update` trigger on `battles`** (`battles_check_part`). It raises `battle_part_*` errors:
   - The main battle must exist, must not be the battle itself, must not be a part, and must be in the same event.
   - That event must have a date. Since both battles are in the same event, they share its date.
   - A battle that has parts cannot become a part, and cannot move to another event while it has parts.
   - A part cannot have winner rows. A constraint trigger on `battle_emcees` also rejects `is_winner` for a part, so a direct insert can't bypass the rule.
3. **`save_battle` accepts `part_of` and `part_number`** in `p_battle`.
   - When `part_of` is set, the winner list must be empty, which replaces the usual winner-count check (`battle_part_winners`).
   - It writes both columns on insert and update. The update keeps the existing values when the keys are absent, because of the `to_jsonb(existing) ||` merge.
4. **`battle_records` adds `and b.part_of is null`.** This is a second safeguard, since parts can't have winners anyway.
5. **`web_battle_card` gains part fields:**
   - `partNumber`: 1 for a main battle with parts, the number for a part, null otherwise.
   - `partOf`: `{_id, name, slug}` or null.
   - `parts`: every video of the group in order, as `{_id, name, slug, partNumber, youtubeId, youtubeViews}`, or `[]`.
   - `winners` are read from the main battle. `youtubeViews` is the total across the group.
   
   Because of this, every list that uses the card (emcee history, event list, recent battles, featured battle) gets totalled views and grouping info without extra queries. `web_battle_detail` overrides `youtubeViews` with the row's own count, so each page's facts panel shows its own video's views.
6. **Lists leave parts out with `part_of is null`.** This applies to `web_emcee_battles`, `web_event_battles`, `web_recent_battles`, `web_search_battles` (and so `web_omnisearch` battle hits) and the battle count in `web_site_stats`. `web_battle_hit` totals views across parts. Line search, the sitemap and battle pages are unchanged, so part pages stay reachable and indexed.
7. **Backfill in the migration.**
   - Strip a trailing `pt. N` / `pt.N` / `part N` from names, then group by (base name, event) where the event has a date and every row has the same emcee set.
   - Link part N ≥ 2 to the part 1 row. Names and slugs are not changed.
   - The 11 known pairs are linked. "Lhipkram vs Jonas 2" has no `pt.` suffix and is in a different event, so it can't match.
8. **Admin.**
   - The form gets a "Part of" battle picker, limited to the chosen event's battles that are not parts, and a part number input.
   - The winner field is hidden when "Part of" is set.
   - The `Battle` type maps `partOf` and `partNumber`.
   - The "No winner yet" list filter skips parts (`part_of is null`).
   - New `battle_part_*` messages are added in `handleApiError`.

## Risks / Trade-offs

- [The backfill could link the wrong rows] → It requires the same event, an event date, the same emcees and a `pt.` suffix. The migration check covers a rematch-style pair, and the count is verified against the hosted data after it's applied (expect 11 links).
- [A part could be the main battle in a featured battle or a reference] → The card still renders it, with the main battle's result and totalled views. This is acceptable.
- [Ordering in `web_search_battles` by own views] → It now sorts by the totalled views, from the same expression used in `web_battle_hit`.

## Migration Plan

1. Add `supabase/supabase/migrations/20261218000400_battle_parts.sql` and a check in `tools/src/migration-checks/battle-parts.mjs`.
2. Run `npm run test` and `npm run typecheck`.
3. Apply the migration to the hosted project with `npx supabase db push` from `supabase/`, then verify the 11 links and an emcee history read.
4. Rollback: a follow-up migration that drops the trigger and columns and restores the previous function bodies. No data is lost, because rows are only linked, never merged.
