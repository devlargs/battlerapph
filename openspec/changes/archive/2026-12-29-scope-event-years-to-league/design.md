# Design

## Context

`web_event_years()` counts events per year over the whole archive and takes no arguments. `web_search_events` already filters by league and year together. `validateEventsSearch` resets everything but the page when a year is set. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** counts on the year links always equal the events the link opens.

**Non-Goals:** restyling the year links or the filter bar.

## Decisions

- **Optional `p_league_id` on `web_event_years`.** The function is dropped and recreated, because a second overload would make calls without arguments ambiguous. Deriving years in the browser was rejected: the list is paged, so it never holds every event.
- **League stays in a year address; search and sort do not.** The league changes which events the year holds, so the link must carry it. Keeping one order per year page is existing behaviour.
- **Picking a league on a year page clears the year.** Keeping it could open an empty year.
- **Previous years stay, dimmed, while a league's years load**, as the event cards already do, so the page does not jump.
- **The row's width is capped by its number of years** on wider screens, so a league with two years does not get two half-page cells. With every year shown nothing changes.

## Risks / Trade-offs

- [Dropping the function interrupts calls] → drop, create and grants run in one transaction.

## Migration Plan

Apply the migration before the website deploys. The current website calls the function without arguments and is unaffected. Rollback: recreate the function without the argument.
