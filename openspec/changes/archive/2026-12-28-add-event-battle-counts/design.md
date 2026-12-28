# Design

## Context

The admin reads `events` through PostgREST with server-side paging, so a filter must run in the database. `emcee_battle_count` and `emcee_total_views` already do this as computed columns.

## Goals / Non-Goals

- Goal: the columns and the filter always agree.
- Non-goal: stored counters. They would need triggers on every battle change.

## Decisions

- **Three computed columns on `events`**: `event_battle_count`, `event_video_count` and `event_video_status` (`NO_BATTLES`, `NONE`, `SOME`, `ALL`), the last derived from the first two. PostgREST can select and filter on them but cannot compare two columns, which is why the status exists. Counting embedded battles in the browser cannot be filtered with paging.
- **A battle uploaded in parts counts once**, as everywhere else (`battle-parts`). It has a video when any of its parts has one. Promo battles count: they are listed battles.
- **A battle has a video** when it has a YouTube id or link, the opposite of the Battles page's "No video yet".
- **One dropdown instead of several switches**: the four states exclude each other, and the shared panel already has a dropdown for options of one field.
- **Refreshing**: saving, adding or deleting a battle already reloads the event lists. A saved event leaves the counts out, so its row keeps them.

## Risks / Trade-offs

- [The status runs for every event when filtered] → a few hundred events, and `battles` is indexed on `event_id` and `part_of`.
- [View battles lists parts separately, so it can show more rows than the count] → parts are badged there.

## Migration Plan

The migration only adds functions. Apply it before the admin console is deployed.
