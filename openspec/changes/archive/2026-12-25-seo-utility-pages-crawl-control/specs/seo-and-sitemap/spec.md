# seo-and-sitemap Delta

## MODIFIED Requirements

### Requirement: Robots rules
The site SHALL be indexable only when its build is configured with the indexable setting equal to `true`; any other value, or none, SHALL make it not indexable. When indexable, `robots.txt` SHALL allow every path, name no private path and point at the sitemap; account pages SHALL be kept out of search by asking search engines not to index them or follow their links. When not indexable, `robots.txt` SHALL disallow everything for every crawler and SHALL NOT mention the sitemap, and every page SHALL ask search engines not to index it or follow its links.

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

## ADDED Requirements

### Requirement: Battle videos in the sitemap
Each battle in the battles sitemap that has a YouTube video SHALL carry a video entry with its thumbnail, title, description, player address and publication date, and its duration when known (1 second to 8 hours). The publication date SHALL follow the same order as the battle page's video upload date. The description SHALL NOT name the winner. A battle without a video SHALL be listed without a video entry.

#### Scenario: Battle with a video
- **WHEN** a crawler reads `/sitemaps/battles.xml`
- **THEN** a battle whose video lasts 12 minutes 5 seconds has a video entry with its YouTube thumbnail, the battle's name, a description, the YouTube player address, a publication date and the duration 725

#### Scenario: Duration unknown
- **WHEN** a battle's video has no known duration
- **THEN** its video entry has no duration

#### Scenario: Battle without a video
- **WHEN** a battle has a transcript but no YouTube video
- **THEN** its sitemap entry has an address and a date only
