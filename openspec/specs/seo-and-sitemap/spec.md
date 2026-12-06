# seo-and-sitemap Specification

## Purpose
Defines what the public site tells search engines and link previews: page titles and descriptions, canonical addresses, structured data, robots rules and the sitemap.

## Requirements

### Requirement: Page metadata
Every page SHALL have a title, a description of at most 300 characters, social preview tags with an image (a default image when the page has none) and a canonical address on the configured site URL (default `https://battlerapph.com`).

#### Scenario: Page without its own image
- **WHEN** a page has no picture of its own
- **THEN** its preview image is the site's default image

### Requirement: List page indexing
On list pages, page numbers above 1 SHALL appear in the canonical address and title ("| Page N"), and any page with a text query SHALL ask search engines not to index it.

#### Scenario: Filtered list
- **WHEN** a search engine opens `/battles?q=abra`
- **THEN** the page is marked not to be indexed

### Requirement: Structured data
Battle pages SHALL describe the video with up to 10 round clips; emcee pages a person, event pages an event and venue pages a place, each with breadcrumbs; the home page the organisation and a site search pointing at `/battles?q=`.

#### Scenario: Battle structured data
- **WHEN** a search engine reads a battle page with lyrics in three rounds
- **THEN** it finds a video description with three clips

### Requirement: Sitemap
`/sitemap.xml` SHALL list the home, battles, emcees, events, locations and stats pages, plus every battle, emcee, event and venue by slug (or id when it has none) with its last update where known. The response SHALL be cacheable for one hour.

#### Scenario: New battle in the sitemap
- **WHEN** a battle is added and the cached sitemap expires
- **THEN** the sitemap includes the battle's address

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

### Requirement: Crawlable list pages
Server requests for `/battles`, `/emcees` and `/events` SHALL answer 200 without a redirect when the address carries no search settings or only non-default ones. Search settings equal to their default (empty `q`, `page` 1, the default `sort`, empty filters) SHALL be left out of the address; an address that spells them out SHALL be redirected once to the address without them, keeping every non-default setting. Cached copies of a page SHALL NOT be shared between different query strings.

#### Scenario: Bare list address
- **WHEN** a crawler requests `/emcees` from the server
- **THEN** it receives the page with status 200 and no redirect

#### Scenario: Pagination survives
- **WHEN** a crawler requests `/battles?page=2`
- **THEN** it receives page 2 with status 200 and the address still has `page=2`

#### Scenario: Spelled-out defaults are cleaned
- **WHEN** a crawler requests `/battles?q=&page=1&sort=highest_viewed&league=&event=`
- **THEN** it is redirected once to `/battles`, which answers 200

#### Scenario: Changing a setting back to its default
- **WHEN** a visitor on `/events?sort=name_asc` picks "Newest first"
- **THEN** the address becomes `/events`

#### Scenario: Query strings are cached separately
- **WHEN** `/battles?page=2` is cached and then `/battles?page=3` is requested
- **THEN** the response is page 3, not the cached page 2
