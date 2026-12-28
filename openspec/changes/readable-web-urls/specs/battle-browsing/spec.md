# battle-browsing Specification Delta

## MODIFIED Requirements

### Requirement: Battle league filter
`/battles` SHALL offer a dropdown of every league. Picking one SHALL list only battles from that league's events, keep the query and the sort, and return to page 1. Page links SHALL keep the league. The address SHALL carry the league's slug.

#### Scenario: Picking a league
- **WHEN** a visitor on page 3 picks Motus in the league dropdown
- **THEN** page 1 of the battles from Motus events is listed and the address carries `league=motus`

#### Scenario: Filtered list as first served
- **WHEN** a visitor opens `/battles?league=motus`
- **THEN** the served page lists the Motus battles and their total
