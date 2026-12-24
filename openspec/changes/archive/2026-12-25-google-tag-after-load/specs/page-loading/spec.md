# Spec Delta

## ADDED Requirements

### Requirement: Analytics script waits for the page
When an analytics id is configured, the website SHALL NOT request the analytics script before the page's `load` event, and the page's HTML SHALL NOT reference it as an external script or preload.

#### Scenario: Opening a page
- **WHEN** a visitor opens any page with analytics configured
- **THEN** the request for the analytics script starts after the page's `load` event

#### Scenario: Analytics not configured
- **WHEN** a visitor opens a page of a site built with no analytics id
- **THEN** the analytics script is never requested
