# Tasks

## 1. Database

- [x] 1.1 Add the migration (card picture column and trigger, counts and years in `web_locations`, two missing regions), checks and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the counts add up to the number of events with a venue
- [x] 1.3 Store a card copy for every venue picture; verify every copy loads and compare the total size

## 2. Shared data

- [x] 2.1 Add the new fields to the venue types; verify typecheck passes in web, admin and mobile

## 3. Admin

- [x] 3.1 Store and clean up the card copy when a venue's picture changes; verify with tests

## 4. Website

- [x] 4.1 Region grouping, event count text, description and list structured data; verify with tests
- [x] 4.2 Region sections, jump links and card pictures; verify at phone and desktop widths

## 5. Finish

- [x] 5.1 Update CLAUDE.md files and changelogs; verify the served HTML and that root tests and typecheck pass
