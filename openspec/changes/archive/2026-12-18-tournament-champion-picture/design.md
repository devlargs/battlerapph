# Design

## Context

`web_tournament_champion` builds the champion as `{_id, alias, slug}` per emcee; `web_tournament_detail` returns `emcees` in the same shape and the website derives the champion from them in `lib/tournament-view.ts`. Emcee pictures elsewhere come from `public.web_image(e.image, e.image_source)`.

## Goals / Non-Goals

**Goals:** show the champion's picture in the list, the page header and the bracket's champion slot.

**Non-Goals:** pictures on every bracket match card; admin console changes.

## Decisions

- Add `image` to the existing emcee objects (new migration with `create or replace`) instead of a separate field, so `TournamentEmcee` simply gains `image` and the derived champion on the detail page carries it for free.
- One small `ChampionBadge` component in `components/tournament/` renders the trophy-free row of round pictures plus names, reused by the list, page header and bracket. When hidden or undecided, callers keep showing the text only.

## Risks / Trade-offs

- The site build needs the migration pushed first; the field is nullable, so an older function simply shows placeholders.
