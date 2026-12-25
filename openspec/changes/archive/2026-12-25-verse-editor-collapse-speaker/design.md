# Design

## Context

The editor draws one virtualized row per line, so list positions and line indexes are the same number today. Line ids are renumbered on every insert and delete.

## Goals / Non-Goals

**Goals:** hide finished lines without ever hiding what the admin is working on, or changing the lyrics.

**Non-Goals:** saving which speakers are collapsed to the database.

## Decisions

- **Rows are derived from lines.** `lib/speaker-runs.ts` turns the lines and the collapsed runs into rows; the virtualizer counts rows, and everything else keeps using line indexes.
- **A collapsed run is remembered by its first and last line id.** If an edit makes the run longer, shorter or split, it no longer matches and shows expanded. A new or edited line can therefore never vanish into a collapsed run. Ids follow the renumbering on inserts and deletes.
- **A round change does not end a run**, because the request is about speakers. A run with several rounds shows "Mixed". Lines without a speaker never form a run, since they still need work.
- **Clicking a collapsed row selects it, like any row**; only the arrow expands it. A drag or Shift range that touches a collapsed row takes all of its lines.
- **The playing line does not expand a run.** Expanding would undo the collapse every time the video plays; the collapsed row is highlighted instead and says how many of its lines are selected.
- **Not an undo step.** It is kept with the unsaved edits, so the restored scroll position still fits.

## Risks / Trade-offs

- An undo that changes a collapsed run shows it expanded → one click collapses it again.
