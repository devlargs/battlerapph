# Design

## Context

Battles point at their event (`battles.event_id`). Battles are written through `save_battle`; single flags are plain updates guarded by RLS. "Main battle" already means part 1 of a split upload, so this feature says "main event" everywhere.

## Goals / Non-Goals

**Goals:** the database guarantees at most one main event per event, whichever screen sets it.

**Non-Goals:** website or mobile display, backfilling existing events.

## Decisions

### 1. A flag on the battle, not a battle id on the event
`battles.is_main_event`, with a partial unique index on `event_id`. A foreign key from `events` back to `battles` would give the two tables a second relationship, and PostgREST then rejects every existing `event:events(...)` embed as ambiguous. The flag also cannot name a battle of another event.

### 2. A trigger keeps the rules
Before a battle is written, a trigger clears the flag when the battle has no event or is a later part, and otherwise clears it on the event's previous main event. One update from the dialog is therefore atomic, without a new RPC.

### 3. Moving a battle drops the flag unless it is sent
`save_battle` keeps the flag when it is not sent and the event is unchanged, and clears it when the event changes. The form switches off when another event is picked, and an admin can switch it on again.

### 4. The dialog
A Mantine modal with one row per battle: name, format, and either **Set as main event** or a **Main event** badge with **Remove**. The main event is first, then by name. Changes apply at once and the dialog stays open. Only the clicked row shows a spinner.

## Risks / Trade-offs

- Replacing a main event also updates the previous battle, so its "updated" time and editor change. That is accurate.
- Two admins setting different main events at the same moment: the unique index rejects the second, who can try again.
