# Design

## Context

`AddBattlesModal` reads and writes the picked event through the zustand store `useAddBattles`, which outlives the window. The Events table already has row actions (Delete, Update, View battles) and mounts `EventBattlesModal` the same way.

## Goals / Non-Goals

**Goals:** reuse the window unchanged in behaviour; one click from an event to its lineup.

**Non-Goals:** a separate draft list per event; changing the Battles page button.

## Decisions

- `AddBattlesModal` takes an optional `eventId`. When the window opens with one, it calls `setEventId` on the store; nothing else changes. Alternative (a second store per event) was rejected: it would split the list and break "closing keeps the list".
- The row action is a compact button labelled "Add battles", shown only when `useCurrentUserRole() === 'superadmin'`; the window is mounted once in `EventsTable`, only for superadmins.
- Creating battles already invalidates the events list (`useCreateBattles`), so the row's battle and video counts update.

## Risks / Trade-offs

- Drafts from an earlier session move to the newly picked event. This matches what changing the picker already does, and the poster makes the event obvious.
