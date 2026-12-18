# Spec Delta

## ADDED Requirements

### Requirement: No stats page for now
The site SHALL NOT serve a stats page: `/stats` SHALL answer the site's not-found page, and no page, menu, footer, sitemap or app link SHALL point to it. The leaderboards are kept for a later return in the `stats-page` change.

#### Scenario: Opening /stats
- **WHEN** a visitor opens `/stats`
- **THEN** they get the site's not-found page

#### Scenario: No links to /stats
- **WHEN** a visitor looks at the header menu, footer or error page
- **THEN** none of them links to `/stats`

## REMOVED Requirements

### Requirement: Leaderboard sections
**Reason**: The stats page is taken down for now.
**Migration**: None; the requirement is kept in the `stats-page` change for when the page returns.

### Requirement: What is counted
**Reason**: The stats page is taken down for now.
**Migration**: None; kept in the `stats-page` change.

### Requirement: Line labels
**Reason**: The stats page is taken down for now.
**Migration**: None; kept in the `stats-page` change.

### Requirement: League entry links
**Reason**: The stats page is taken down for now.
**Migration**: None; kept in the `stats-page` change.
