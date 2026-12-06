# Design

## Context

`BattleDetail` builds its header from the `Battle` view model, which only
carries the league and event *names* (plus the event `_id`). The battle detail
RPC response (`BattleDetailEvent`) already has the event slug, league `_id`
and slug. `EventDetail` already has `event.location` with `_id` and `slug`.
TanStack Router `<Link>` renders a real `<a href>` during SSR.

## Goals / Non-Goals

**Goals:** real `<a href>` links in the SSR HTML, unchanged look.

**Non-Goals:** a league page (there is none; the league goes to
`/events?league=<id>`, the existing filter), linking the date.

## Decisions

- Add a pure helper in `lib/` that turns a battle's event into the link
  targets (event handle = slug, else id; league id when the league is known)
  and store them on the `Battle` view model as `eventHandle` and `leagueId`.
  A helper in `lib/` keeps it unit-testable under the plain Vitest config.
- League links to `/events?league=<id>` because the events filter takes the
  league id. When the league is unknown ("Unknown League") it stays text.
- Links take the existing text classes plus `hover:text-accent` so the
  look only changes on hover, matching the emcee-card links.
- "All battles" becomes `<Link to="/battles">` with the same classes; the
  `onNavigate` prop stays for the other callers in the file.

## Risks / Trade-offs

- [Nested interactive elements] → the heading emcee links contain only text.
