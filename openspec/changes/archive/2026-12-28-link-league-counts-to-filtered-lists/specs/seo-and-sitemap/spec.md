## ADDED Requirements

### Requirement: League-filtered battle and emcee lists
A page of `/battles` or `/emcees` with a league SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: Battles of a league
- **WHEN** a search engine opens `/battles?league=<id>`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=<id>`

#### Scenario: Emcees of a league
- **WHEN** a search engine opens `/emcees?league=<id>`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=<id>`
