# Design

## Context

Each detail route builds its head in its `loader` (title, description,
canonical, image) and `head` (meta tags and JSON-LD scripts). The helpers live
in `apps/web/src/lib/seo/`. The data a richer snippet needs is already loaded
for SSR: an emcee's battles, an event's battles, a venue's events, a battle's
winners and judging, and the tournament list with champions. So no new query
is needed except the sitemap one.

## Goals / Non-Goals

**Goals:** factual, unique titles and descriptions per page; complete
sitemap coverage; richer structured data that stays valid in Google's Rich
Results test.

**Non-Goals:** no visible layout or copy changes on the pages; no new
dependencies or env vars; no Search Console or backlink work (it needs the
owner's accounts).

## Decisions

- **Snippet text is built by pure functions in `lib/seo/`** (`page-snippets.ts`):
  one builder per page kind. The routes call them, and the vitest suite tests
  them. This keeps the routes thin, as `apps/web/CLAUDE.md` asks.
- **Main league for an emcee** is the most frequent `event.league.name` across
  their battles. A tie goes to the league seen first, since the list comes
  newest first. Rejected: the emcee's description text (free-form, and often
  missing).
- **Judges' score**: count the judges whose `votedFor` includes any winner id
  against the rest. Shown only when the battle has winners and at least one
  judging entry.
- **Results in snippets despite spoiler mode**: spoiler mode is a per-visitor
  setting on the page. A search snippet is outside it, and the competitor
  shows results.
- **Long dates** are formatted from the ISO date (`YYYY-MM-DD`, already in
  Philippine time via `formatIsoDate`) as "August 10, 2019". This avoids
  `Intl` differences between server and client.
- **Emcee profile page** is a `ProfilePage` whose `mainEntity` is the
  existing `Person`, plus `memberOf` leagues and `dateModified`. Google
  supports `ProfilePage` for profile pages of people.
- **Tournament detail gets no Event JSON-LD**: there is no venue, and Google
  flags an Event without a location. The description carries the champion
  instead.
- **Sitemap**: add a `tournaments` branch to `web_sitemap_rows`. Its date is
  `greatest(t.updated_at, max(m.updated_at))` over `tournament_matches`. Then
  add the kind to `web_sitemap_index`'s `values` list and to `SITEMAP_KINDS`.
  The `/sitemaps/$file` route then maps it to `/tournaments/<handle>`
  unchanged.
- **Tournaments page description** reads the tournament hits from the query
  cache in the loader (they are prefetched for SSR). It falls back to the
  current static text when they are absent, as on a client-side navigation.

## Risks / Trade-offs

- [Titles get longer] → every title stays `truncate(…, 70)`.
- [Old sitemap function signature] → `create or replace` keeps the same
  signatures and grants; the migration check asserts the new kind.
