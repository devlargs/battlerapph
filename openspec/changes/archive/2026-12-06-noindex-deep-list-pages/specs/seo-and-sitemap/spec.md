## MODIFIED Requirements

### Requirement: List page indexing
On list pages, page numbers above 1 SHALL appear in the canonical address and title ("| Page N"). A page with a text query, or with a page number above the last page whose results are server-rendered (page 20), SHALL ask search engines not to index it while still following its links (`noindex, follow`).

#### Scenario: Filtered list
- **WHEN** a search engine opens `/battles?q=abra`
- **THEN** the page is marked not to be indexed

#### Scenario: Last server-rendered page
- **WHEN** a search engine opens `/battles?page=20`
- **THEN** the page lists its results and is not marked `noindex`

#### Scenario: Page beyond the server-rendered limit
- **WHEN** a search engine opens `/emcees?page=21`
- **THEN** the page is marked `noindex, follow`
