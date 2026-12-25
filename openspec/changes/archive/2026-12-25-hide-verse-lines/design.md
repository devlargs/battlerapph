# Design

## Context

`battles.verses` (jsonb array) is the source of truth. A trigger rebuilds `battle_lines` from it, which every search, annotation check and cross-battle quote reads. `web_battle_detail` returns `verses`, `rhyme_tags`, `verse_groups` and `verse_references` for the website and the mobile app. Verse groups cover consecutive line ids.

## Goals / Non-Goals

**Goals:** hiding is reversible without loss; hidden text never leaves the database for a non-admin.

**Non-Goals:** hiding whole verse groups or battles; a "show only hidden" filter; hiding by speaker automatically; hiding the annotations table rows (they do not contain the line and only render on a shown line).

## Decisions

- **`hidden: true` in the line's JSON**, omitted when shown. No column, no backfill for 1,377 battles, and saves, undo, revisions and corrections already carry whole lines. A separate table keyed by uid would need its own sync.
- **Hidden lines are not put in `battle_lines`.** All search functions, totals, the sitemap and the annotation guard then exclude them with no change. A `hidden` column there would need a filter in each reader, and one miss would leak.
- **`web_battle_detail` filters on the server**, so web and mobile need no change and the text is not sent. Lines keep their ids, so annotations and anchors still match. Groups are clamped to their first and last shown line, because the clients start a group at its `startLineId`.
- **`web_find_line` falls back from uid to line id**; it must not when the uid belongs to a hidden line, or a reference would quote a neighbour.
- **UI**: existing Mantine controls and the row's icon group. State is carried by a "Hidden" badge and dimmed text, not by the hover-only icons or colour alone. The bar's button acts on the selection as Hide unless everything selected is hidden.

## Risks / Trade-offs

- An admin console built before this change drops the flag when it saves a battle, which shows its hidden lines again → deploy the console before using it, and reload open tabs.
- All lines hidden still leaves the status In Progress or Published → intended; the admin still has lines to work on.

## Migration Plan

Apply the migration first: with no hidden lines it changes nothing. Then deploy the admin console.
