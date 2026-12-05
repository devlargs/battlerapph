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
`robots.txt` SHALL disallow `/debug` and `/account/`.

#### Scenario: Crawling account pages
- **WHEN** a crawler reads robots.txt
- **THEN** `/account/` is disallowed
