# reference-leaderboards Specification

## Purpose
Covers the `/stats` reference leaderboards (the emcees, events, leagues, lines and verse groups that battles reference or parody most). The page is taken down for now; the `stats-page` change holds its behavior for a later return.

## Requirements

### Requirement: No stats page for now
The site SHALL NOT serve a stats page: `/stats` SHALL answer the site's not-found page, and no page, menu, footer, sitemap or app link SHALL point to it. The leaderboards are kept for a later return in the `stats-page` change.

#### Scenario: Opening /stats
- **WHEN** a visitor opens `/stats`
- **THEN** they get the site's not-found page

#### Scenario: No links to /stats
- **WHEN** a visitor looks at the header menu, footer or error page
- **THEN** none of them links to `/stats`
