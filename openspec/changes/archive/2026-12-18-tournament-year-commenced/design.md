# Design

## Context

Tournaments have no date of their own; the website derives start/end dates from the events of their bound battles. Tournaments like Isabuhay run all year, so the admin wants a stored commencement that is a year, not a day.

## Goals / Non-Goals

**Goals:**
- Store an optional year commenced per tournament, edit it in admin, show it in admin and on the website.

**Non-Goals:**
- Changing the event-derived dates, the list order or the year filter.

## Decisions

- **Column `year_commenced smallint`, nullable, check 1990–2100.** A year is what the user asked for ("no specific date, all year round"); a `date` column would invite fake day/month precision. Existing tournaments stay null.
- **Admin input: Mantine `YearPickerInput`** (already in `@mantine/dates`), clearable. Editable on create and update.
- **Website**: `web_tournaments` and `web_tournament_detail` return `yearCommenced`; the list appends "Commenced 2026" to the meta line, the page adds a Commenced fact. Replaced via `create or replace` in a new migration (old ones are never edited).

## Risks / Trade-offs

- Two date notions (year commenced vs. event-derived dates) can disagree; the commenced year is an admin statement and is shown as such.
