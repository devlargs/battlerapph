# Tasks

## 1. Database

- [x] 1.1 Add venues, previous and next to `web_tournament_detail` in a migration, with checks and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify Isabuhay 2013, 2014 and 2026 there
- [x] 1.3 Add the fields to `TournamentDetail`; verify typecheck passes

## 2. Search data

- [x] 2.1 Title, event data and battle list on the route; verify with tests

## 3. Page

- [x] 3.1 Summary above the bracket, battle names as link text and round headings; verify with tests for the text and hidden results
- [x] 3.2 Previous and next tournament links, shared with the event page; verify both pages in the browser

## 4. Finish

- [x] 4.1 Update CLAUDE.md and the changelog; verify the served HTML of a decided and an empty tournament, phone and desktop widths, and that root tests and typecheck pass
