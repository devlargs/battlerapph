# Design

## Context

`battles` has no date column; `events.date` (timestamptz, nullable) is the battle's date. `fetchBattles` already embeds `event:events(id, name, league:leagues(id, name))` and orders with `resolveOrder` and a single `.order()`.

## Goals / Non-Goals

**Goals:** show the event date per battle and sort the list by it, server-side, in the same request.

**Non-Goals:** no migration or view; no change to the public site.

## Decisions

- Add `date` to the event embed and a `date` sort key mapped to `event(date)`. PostgREST orders the parent rows by a to-one embed's column (`order=event(date).desc.nullslast`); checked against the live project, both directions work with the `event` alias.
- Nulls last in both directions (battles with no event date are not useful at either end), and `id` as a tie-breaker so pages stay stable when many battles share an event date.
- Display the date as `YYYY-MM-DD` on the Philippine calendar day via the shared `formatIsoDate` helper (`@battlerapph/utils`) the website already uses, so both apps show the same day.

## Risks / Trade-offs

- [Sorting by an embedded column may be slower than a local column] → ~1–2k battles, `events_date_idx` exists; acceptable.
