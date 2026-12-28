# Design

## Context

`events.date` is a single timestamp and the form requires it. The event page reads `web_event_detail`, which returns ready-made JSON. The admin reads `events` with `*`, so a new column arrives without a query change. Existing RLS already limits event writes to admins.

## Goals / Non-Goals

**Goals:** a short note next to the date it explains, in the page as first served.

**Non-Goals:** rich text, structured date precision ("month only"), notes in search results or structured data.

## Decisions

1. **A `note text` column on `events`**, null when there is none, with a check that it is not blank and is at most 500 characters. A free note covers more cases than a date-precision enum (disputed dates, two-day events, postponed events). The admin trims the text and stores an empty one as null, so the page has a single "no note" case.
2. **`web_event_detail` returns `note`** by replacing the function from `20261206000400_keep_old_slugs.sql`, otherwise unchanged. Lists do not return it, because no list shows it.
3. **The page shows it as a full-width row of the facts block**, labelled "Note", using the existing tokens and type. It sits directly under the date it qualifies. A tinted callout box was rejected: it would read as a warning and compete with the title. React escapes the text, and `whitespace-pre-line` keeps line breaks.

## Risks / Trade-offs

- [Event pages are cached for up to an hour] → A new or edited note can take that long to show, as with every other event fact.
- [Site deployed before the migration] → `note` is optional in the type, so the page simply shows none.
- [Admin deployed before the migration] → Saving an event would fail, so the migration is applied first.
