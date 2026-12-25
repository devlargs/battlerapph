# Design

## Context

`PageHeader` already renders an "Advanced filters" panel from an `advancedFilters` array, used by Battles and Emcees. `admin-content-lists` requires every control in that panel to be the same kind of switch. `fetchBattles` has a single-value `status` param that no page uses.

## Goals / Non-Goals

**Goals:** filter the Verses list by one or more statuses with the existing panel.

**Non-Goals:** a status filter on the Battles page; changing the panel's design; keeping filters across reloads.

## Decisions

- **Three switches, not a dropdown or a segmented control.** This keeps the panel's one-kind-of-switch rule, needs no change to the shared component, and lets an admin combine statuses (Empty + In Progress = everything unpublished).
- **`status` becomes `statuses?: VerseStatus[]`**, applied with `in`. An empty selection is sent as `undefined`, so the query is the same as today and `listFields` does not treat the list as filtered.
- **The store keeps statuses in a fixed order**, so the same selection always gives the same query key whatever order the switches were used in.
- **`listFields` maps `statuses` to `status`**, so publishing, unpublishing or saving lines refetches a status-filtered list.

## Risks / Trade-offs

- All three switches on lists the same battles as none on. This is harmless and the count badge shows why.
