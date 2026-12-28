## MODIFIED Requirements

### Requirement: Emcee directory
`/emcees` SHALL list emcees 24 per page, read `q`, `page`, `league` (a league id, default none) and `sort` (`views_desc` "Most viewed" by default, `alias_asc` "A → Z", or `alias_desc` "Z → A"; anything else means `views_desc`) from the URL, and filter by the filter box after 300 ms. "Most viewed" SHALL order emcees by the total YouTube views of all their battles, highest first, with ties and emcees without battles ordered by alias A → Z. With a filter query, match rank SHALL come before the chosen sort. The sort choices SHALL be links, with "Most viewed" first.

#### Scenario: Default order
- **WHEN** a visitor opens `/emcees`
- **THEN** the emcee with the most total views is listed first and "Most viewed" is marked as the current sort

#### Scenario: Alphabetical order
- **WHEN** a visitor picks "A → Z"
- **THEN** emcees are listed by alias in alphabetical order and the URL carries `sort=alias_asc`

#### Scenario: Reverse order
- **WHEN** a visitor picks "Z → A"
- **THEN** emcees are listed by alias in reverse alphabetical order

#### Scenario: Most viewed
- **WHEN** a visitor on another sort picks "Most viewed" and emcee A's battles total 30,000,000 views while emcee B's total 5,000,000
- **THEN** emcee A is listed before emcee B and the URL is `/emcees`

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the emcee is ranked by 25,819,227 views

#### Scenario: No battles
- **WHEN** two emcees have no battles
- **THEN** they are listed after every emcee with views, in alias order

### Requirement: Emcees by letter
`/emcees?letter=<a to z>` SHALL list only the emcees whose alias starts with that letter, ignoring case, in alias order, 24 per page. `/emcees?letter=other` SHALL list those whose alias starts with anything else. A letter page SHALL stay in alias order even though the whole list opens on "Most viewed". `letter` SHALL reset the query, the league and the sort, so each letter has one address; any other value SHALL be ignored.

#### Scenario: Letter page
- **WHEN** a visitor opens `/emcees?letter=t` and 17 aliases start with T
- **THEN** those 17 emcees are listed and T is marked as current

#### Scenario: Digits and symbols
- **WHEN** a visitor picks "#"
- **THEN** the address is `/emcees?letter=other` and "$tep G" and "3rdy" are listed

#### Scenario: Letter page order
- **WHEN** a visitor opens `/emcees?letter=a` and a later alias has more views than an earlier one
- **THEN** the earlier alias is still listed first

## ADDED Requirements

### Requirement: Emcee league filter
`/emcees` SHALL offer a dropdown of every league. Picking one SHALL list only emcees with at least one battle from that league's events, keep the query and the sort, and return to page 1 of the whole list. A battle uploaded in parts SHALL count by its main battle, as on the league page. Sort and page links SHALL keep the league. When nothing matches, the page SHALL say so and offer "Clear filter", which removes the query and the league.

#### Scenario: Picking a league
- **WHEN** a visitor picks Motus in the league dropdown
- **THEN** only emcees who battled at a Motus event are listed and the address carries that league

#### Scenario: Picking a league on a letter page
- **WHEN** a visitor on `/emcees?letter=a` picks a league
- **THEN** every emcee of that league is listed and the letter is gone from the address

#### Scenario: Searching within a league
- **WHEN** a visitor filtered to FlipTop types "loonie"
- **THEN** only FlipTop emcees matching "loonie" are listed
