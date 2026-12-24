# Design

## Context

This change was first drafted for the brand searches alone. Issue #38 covers the same heading, title and structured data plus the roster, so both are handled here.

`web_site_stats()` does not return a line count, although the issue assumes it does. `battle_lines` holds about 534,000 rows, and a full count took 4.2 seconds on the hosted database.

## Goals / Non-Goals

**Goals:** a stable statement of what the site is in the heading, title, copy and structured data; home page links that go to the emcees people look for.

**Non-Goals:** new pages, keyword-stuffed copy, new env vars, the mobile app's home screen, and `sameAs` links (the site has no official social profiles on record; FlipTop's belong to the league, not to us).

## Decisions

- **Statement above the hero, not inside it.** The featured battle keeps its size and style and only changes tag. The statement is a compact band using existing tokens, so the hero stays near the top on phones.
- **Descriptive H1, brand in the title.** The H1 carries what people search for; the title keeps "Battle Rap PH" first and stays under 60 characters. "Battle Rap Philippines" goes in the intro, description, footer and alternate names.
- **Estimated line count.** `web_site_stats()` reads `pg_class.reltuples` for `battle_lines`, which is instant. The page rounds it down to the nearest 10,000 and says "about". Alternatives: `count(*)` (seconds per call) and a trigger-kept counter (extra write on every verse save for a number shown rounded).
- **Copy built by a pure function** (`lib/home-intro.ts`), so missing counts are tested without rendering.
- **One `@graph`** with `/#organization` and `/#website`; the website names the organisation as publisher by id.

## Risks / Trade-offs

- [The estimate drifts between autovacuum runs, by up to about 10%] → rounded down and worded "about"; left out below 10,000 or when unknown.
- [Ranking depends on things the code cannot do] → by hand: verify the domain in Google Search Console, submit the sitemap, request indexing of `/`, run the Rich Results Test on the live page, and earn links from league and emcee pages.
