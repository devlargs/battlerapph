# Spec Delta

## MODIFIED Requirements

### Requirement: Battle list parameters
`/battles` SHALL read `q` (text, default empty), `page` (whole number from 1, default 1), `sort` (`highest_viewed` default, or `recent`; anything else means `highest_viewed`) and `year` (four digits, default none) from the URL, and show 24 battles per page. When `year` is set the year page SHALL be shown and the other settings SHALL be dropped from the address.

#### Scenario: Unknown sort value
- **WHEN** a visitor opens `/battles?sort=oldest`
- **THEN** battles are sorted by most viewed

#### Scenario: Year with other settings
- **WHEN** a visitor opens `/battles?year=2019&page=3`
- **THEN** the address becomes `/battles?year=2019` and the year page is shown

### Requirement: Sort choice
Visitors SHALL be able to choose "Most viewed" or "Most recent" through links that keep the search text; changing it SHALL return to page 1.

#### Scenario: Switching sort
- **WHEN** a visitor picks "Most recent"
- **THEN** the URL sort becomes `recent` and page 1 is shown

#### Scenario: Sort without scripts
- **WHEN** a crawler reads the server's HTML of `/battles`
- **THEN** it finds a link to `/battles?sort=recent`

### Requirement: Pagination
When results span more than one page the list SHALL show Prev and Next, and numbered links to the first page, the last page and the pages next to the current one, with the current page marked. When that leaves pages out, an "All pages" control SHALL open to a link to every page. Every link SHALL be present in the server's HTML.

#### Scenario: Single page
- **WHEN** all results fit on one page
- **THEN** no pagination controls are shown

#### Scenario: Middle page
- **WHEN** a visitor is on page 30 of 57
- **THEN** links to pages 1, 28, 29, 31, 32 and 57 are shown and 30 is marked as the current page

#### Scenario: Any page from the first
- **WHEN** a visitor on page 1 of 57 opens "All pages"
- **THEN** a link to each of the 57 pages is shown

## ADDED Requirements

### Requirement: Battles by year
The battles list SHALL link, when not searching, to one page per year that has battles, newest first, each with its number of battles. A year page SHALL list every battle whose event was held that year, grouped under its event with the event's date, newest event first, and link to every other year.

#### Scenario: Year page
- **WHEN** a visitor opens the 2019 page and 113 battles were held that year
- **THEN** all 113 battles are listed on one page, each linking to its battle, under events that link to their event

#### Scenario: Moving between years
- **WHEN** a visitor on the 2019 page picks 2018
- **THEN** the battles of 2018 are listed
