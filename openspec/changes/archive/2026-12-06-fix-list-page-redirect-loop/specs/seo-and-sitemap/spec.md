# Spec Delta

## ADDED Requirements

### Requirement: Crawlable list pages
Server requests for `/battles`, `/emcees` and `/events`, with or without a query string, SHALL resolve to a page in at most one redirect, and the redirect SHALL keep every search setting the page understands (such as `q`, `page` and `sort`). Cached copies of a page SHALL NOT be shared between different query strings.

#### Scenario: Bare list address
- **WHEN** a crawler requests `/emcees` from the server
- **THEN** it is redirected at most once and then receives the page with status 200

#### Scenario: Pagination survives
- **WHEN** a crawler requests `/battles?page=2`
- **THEN** the final address still has `page=2` and the page answers 200

#### Scenario: Query strings are cached separately
- **WHEN** `/battles?page=2` is cached and then `/battles?page=3` is requested
- **THEN** the response is page 3, not the cached page 2
