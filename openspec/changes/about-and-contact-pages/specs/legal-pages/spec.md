# Spec Delta

## ADDED Requirements

### Requirement: Last-updated date
Both legal pages SHALL show "Last updated" with the date their text last changed, and their sitemap entries SHALL carry the same date.

#### Scenario: Reading the date
- **WHEN** a visitor opens `/privacy`
- **THEN** it shows "Last updated Dec 07, 2026", the date the sitemap gives for `/privacy`

### Requirement: Legal page caching
The `/privacy` and `/terms` responses SHALL be cacheable for one day.

#### Scenario: Cache header
- **WHEN** `/terms` is requested
- **THEN** the response carries a `cache-control` header with a lifetime of 86,400 seconds
