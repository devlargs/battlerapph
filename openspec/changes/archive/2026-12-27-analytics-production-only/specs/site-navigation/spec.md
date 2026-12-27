# Spec Delta

## ADDED Requirements

### Requirement: Analytics only on the live site
Analytics SHALL be on only when the site's build has an analytics id and the indexable setting equal to `true`, and the page is not opened on the visitor's own machine (`localhost`, a `.localhost` name, `127.0.0.1` or `[::1]`). A build without the indexable setting SHALL render no analytics code in its pages, even with an analytics id configured.

#### Scenario: Staging
- **WHEN** a visitor opens a page of a copy built with an analytics id and without the indexable setting
- **THEN** the page has no analytics code, the analytics script is never requested and no page view is recorded

#### Scenario: Production build on localhost
- **WHEN** a developer opens a page of a production build on `localhost`
- **THEN** the analytics script is never requested and no page view is recorded

#### Scenario: Live site
- **WHEN** a visitor opens a page on the production site
- **THEN** analytics is on

## MODIFIED Requirements

### Requirement: Page-view tracking
When analytics is on, the site SHALL record one page view for the first page and one for every change of URL, including changes to search parameters; when it is off nothing SHALL be tracked. Page views that happen before the analytics script has loaded SHALL be kept and sent once it has, each with its own URL. A visit that ends before the script has loaded MAY go uncounted.

#### Scenario: Changing the page number
- **WHEN** analytics is on and a visitor moves to page 2 of a list
- **THEN** a page view is recorded for the new URL

#### Scenario: First page
- **WHEN** analytics is on and a visitor opens a page and stays until the analytics script has loaded
- **THEN** exactly one page view is sent for that page
