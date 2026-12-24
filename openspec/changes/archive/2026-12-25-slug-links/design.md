# Design

## Context

`web_battle_hit` and `web_event_hit` (latest in `20261225000800_league_pages.sql`) build every search, omnisearch and league row. They return ids but no slugs for the emcees, event and venue. The featured battle comes from `web_battle_card`, which already returns `event.slug`; only the home page ignores it.

## Goals / Non-Goals

**Goals:** no id links in the server HTML of `/`, `/battles`, `/events` and league pages; id addresses answer 301.

**Non-Goals:** judge links and lyric reference links on battle pages, which know only an id. The redirect covers them. No change to lookups: functions still accept ids.

## Decisions

- **Add fields, do not change any.** `emceeSlugs` is parallel to `emceeIds`, as `emceeAliases` and `emceeImageSources` are, with `null` where an emcee has no slug. Deployed clients keep working, so the migration can go first.
- **Fall back to the id** (`slug ?? id`), as `Bracket.tsx` does, so rows cached from before the migration still link somewhere valid.
- **Redirect in `formerSlugRedirect`** rather than per route: all six kinds of page already call it. Status 301 is what they already send, and the cache stores it.
- **Venue name can wrap or be cut** on a narrow card: the link truncates inside the card's width and the date keeps its own.

## Risks / Trade-offs

- Old shared id links cost one extra request → permanent, so browsers and crawlers remember it.
- A renamed record changes where its id address points while a browser remembers the older 301 → the former slug redirects on to the current one.
