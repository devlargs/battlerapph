## MODIFIED Requirements

### Requirement: Paging lists
Lists SHALL offer 5, 10, 25, 50 or 100 rows per page and show "No Data" with a list-specific message when nothing matches. Below the page numbers, each list SHALL show "Total Results: X", where X is the number of records matching the current search and filters across all pages.

#### Scenario: Larger pages
- **WHEN** an admin picks 50 rows per page
- **THEN** up to 50 records are shown per page

#### Scenario: Total of a filtered list
- **WHEN** an admin filters the emcees list so that 213 emcees match, shown 10 per page
- **THEN** "Total Results: 213" is shown below the page numbers

#### Scenario: Total follows the search
- **WHEN** an admin types a search that narrows the matches from 213 to 4
- **THEN** the line changes to "Total Results: 4"

#### Scenario: Nothing matches
- **WHEN** a search matches no records
- **THEN** "Total Results: 0" is shown
