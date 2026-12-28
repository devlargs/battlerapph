# Proposal

## Why

On `/events`, the year links ignore the chosen league. With Motus picked, whose first event in the archive is from 2020, the row still runs back to 2010 with every league's counts, and picking a year silently drops the league.

## What Changes

- With a league chosen, the year links list only the years that league held events, each with that league's number of events.
- Picking a year keeps the league: `/events?league=<id>&year=2022` lists that league's 2022 events. Until now a year address dropped the league. Text search and sort are still dropped.
- "All" returns to every year of the chosen league, and is marked while the league's whole list is shown.
- Picking another league on a year page still returns to the whole list, now of that league, so nobody lands on a year the league has no events in.

Out of scope: the year links of `/battles`.

## Capabilities

### New Capabilities

### Modified Capabilities
- `event-pages`: year links and year pages follow the chosen league.
- `seo-and-sitemap`: a year page narrowed to a league is a filtered list (canonical to itself, `noindex`), and the description's years are the league's.

## Impact

- `supabase`: `web_event_years` takes an optional league (new migration); calls without one are unchanged, so the deployed website keeps working.
- `packages/data`: event years query and its query option.
- `apps/web`: `/events` address rules, loader, year links and description.
