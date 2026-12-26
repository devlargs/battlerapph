# Spec Delta

## MODIFIED Requirements

### Requirement: Analytics script waits for the page
When analytics is on, the website SHALL NOT request the analytics script before the page's `load` event, and the page's HTML SHALL NOT reference it as an external script or preload. When analytics is off, the script SHALL never be requested.

#### Scenario: Opening a page
- **WHEN** a visitor opens any page with analytics on
- **THEN** the request for the analytics script starts after the page's `load` event

#### Scenario: Analytics not configured
- **WHEN** a visitor opens a page of a site built with no analytics id
- **THEN** the analytics script is never requested
