## MODIFIED Requirements

### Requirement: Robots rules
The site SHALL be indexable only when its build is configured with the indexable setting equal to `true`; any other value, or none, SHALL make it not indexable. When indexable, `robots.txt` SHALL disallow `/debug` and `/account/` and point at the sitemap. When not indexable, `robots.txt` SHALL disallow everything for every crawler and SHALL NOT mention the sitemap, and every page SHALL ask search engines not to index it or follow its links.

#### Scenario: Crawling account pages
- **WHEN** a crawler reads robots.txt on the production site
- **THEN** `/account/` is disallowed and the sitemap is listed

#### Scenario: Crawling the staging site
- **WHEN** a crawler reads robots.txt on a copy built without the indexable setting
- **THEN** every path is disallowed and no sitemap is listed

#### Scenario: Staging page opened directly
- **WHEN** a search engine opens any page on a copy built without the indexable setting
- **THEN** the page is marked `noindex, nofollow`
