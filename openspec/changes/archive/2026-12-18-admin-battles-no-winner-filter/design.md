# Design

## Context

The admin list is read with supabase-js from `battles`, embedding `battle_emcees(position, is_winner, emcee)`. Saving enforces winners for non-promo battles, but imported rows can still lack them. Admin components never import the Supabase client; the filter goes through `fetchBattles`.

## Goals / Non-Goals

**Goals:** filter on the server so paging and the total count stay right.

**Non-Goals:** no database view, RPC or migration; no change to the website.

## Decisions

- **PostgREST null-embed filter.** When the filter is on, `fetchBattles` adds a second embed `winner_links:battle_emcees(battle_id)` filtered to `is_winner = true` and requires `winner_links` to be null, plus `promo = false`. This is an anti-join PostgREST supports directly; the existing `battle_emcees` embed is untouched, so every emcee still shows in the row. Alternative: a `battles_without_winner` view or RPC — needs a migration and a check for a filter that one query can express.
- **Separate toggle, not a third segmented option.** Completeness and "no winner" are independent; a `Switch` beside the segmented control lets them combine.

## Risks / Trade-offs

- [Embedded null filtering depends on the PostgREST version] → hosted Supabase runs PostgREST 12+, which supports it; checked against the live project.
