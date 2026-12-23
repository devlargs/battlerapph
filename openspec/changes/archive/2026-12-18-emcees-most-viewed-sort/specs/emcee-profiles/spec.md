## MODIFIED Requirements

### Requirement: Emcee directory
`/emcees` SHALL list emcees 24 per page, read `q`, `page` and `sort` (`alias_asc` "A → Z" by default, `alias_desc` "Z → A", or `views_desc` "Most viewed") from the URL, and filter by the filter box after 300 ms. "Most viewed" SHALL order emcees by the total YouTube views of all their battles, highest first, with ties and emcees without battles ordered by alias A → Z. With a filter query, match rank SHALL come before the chosen sort.

#### Scenario: Reverse order
- **WHEN** a visitor picks "Z → A"
- **THEN** emcees are listed by alias in reverse alphabetical order

#### Scenario: Most viewed
- **WHEN** a visitor picks "Most viewed" and emcee A's battles total 30,000,000 views while emcee B's total 5,000,000
- **THEN** emcee A is listed before emcee B and the URL carries `sort=views_desc`

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the emcee is ranked by 25,819,227 views

#### Scenario: No battles
- **WHEN** two emcees have no battles
- **THEN** they are listed after every emcee with views, in alias order
