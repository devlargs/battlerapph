# Spec Delta

## ADDED Requirements

### Requirement: Robots rules for AI use and bulk crawlers
When the site is indexable, `robots.txt` SHALL state with a content signal that the content may be used for search and for answering with a link, and not for training AI models, and SHALL disallow everything for each crawler on the site's list of bulk crawlers. It SHALL name no path under `/api/`.

#### Scenario: Search crawler reads the rules
- **WHEN** Googlebot reads robots.txt on the production site
- **THEN** every path is allowed to it and the file carries `Content-Signal: search=yes, ai-input=yes, ai-train=no`

#### Scenario: Training crawler reads the rules
- **WHEN** GPTBot reads robots.txt on the production site
- **THEN** it finds a group naming it with `Disallow: /`

#### Scenario: Read address not advertised
- **WHEN** anyone reads robots.txt on the production site
- **THEN** it names no path under `/api/`

#### Scenario: Staging copy
- **WHEN** a crawler reads robots.txt on a copy built without the indexable setting
- **THEN** the file is only the rule that disallows everything for every crawler

### Requirement: Guide states the allowed use
The guide for AI assistants SHALL say what use is allowed: reading pages to answer a question and citing them with a link is welcome; copying the archive in bulk, building a data set from it and training models on it are not, and the terms page has the rules. It SHALL say that requests are limited and that an answer of 429 means wait for the time in `Retry-After`.

#### Scenario: Assistant asked to collect every transcript
- **WHEN** an assistant reads the guide before fetching battle pages in bulk
- **THEN** it learns that bulk copying is not allowed and that the terms page has the rules

#### Scenario: Assistant slowed down
- **WHEN** an assistant receives 429 from the site
- **THEN** the guide has told it to wait for `Retry-After` before asking again

## MODIFIED Requirements

### Requirement: Robots rules
The site SHALL be indexable only when its build is configured with the indexable setting equal to `true`; any other value, or none, SHALL make it not indexable. When indexable, `robots.txt` SHALL allow every path to every crawler that is not on the site's list of bulk crawlers, name no private path and point at the sitemap; account pages SHALL be kept out of search by asking search engines not to index them or follow their links. When not indexable, `robots.txt` SHALL disallow everything for every crawler and SHALL NOT mention the sitemap, and every page SHALL ask search engines not to index it or follow its links.

#### Scenario: Crawling account pages
- **WHEN** a crawler reads robots.txt on the production site and then opens `/account/settings`
- **THEN** robots.txt does not block the page, and the page is marked `noindex, nofollow`

#### Scenario: Debug page not advertised
- **WHEN** anyone reads robots.txt on the production site
- **THEN** it does not mention `/debug` and it lists the sitemap

#### Scenario: Crawling the staging site
- **WHEN** a crawler reads robots.txt on a copy built without the indexable setting
- **THEN** every path is disallowed and no sitemap is listed

#### Scenario: Staging page opened directly
- **WHEN** a search engine opens any page on a copy built without the indexable setting
- **THEN** the page is marked `noindex, nofollow`
