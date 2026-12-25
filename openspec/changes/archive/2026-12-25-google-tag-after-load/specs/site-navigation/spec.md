# Spec Delta

## MODIFIED Requirements

### Requirement: Page-view tracking
When an analytics id is configured, the site SHALL record one page view for the first page and one for every change of URL, including changes to search parameters; with no id configured nothing SHALL be tracked. Page views that happen before the analytics script has loaded SHALL be kept and sent once it has, each with its own URL. A visit that ends before the script has loaded MAY go uncounted.

#### Scenario: Changing the page number
- **WHEN** analytics is configured and a visitor moves to page 2 of a list
- **THEN** a page view is recorded for the new URL

#### Scenario: First page
- **WHEN** a visitor opens a page and stays until the analytics script has loaded
- **THEN** exactly one page view is sent for that page
